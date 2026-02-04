package com.ondo.ondoback.ocr.service;

import com.ondo.ondoback._global.common.util.S3Uploader;
import com.ondo.ondoback.ocr.dto.InferenceResult;
import com.ondo.ondoback.ocr.dto.OcrDraftPayload;
import com.ondo.ondoback.ocr.dto.OcrItem;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Slf4j
@Service
public class OcrFlowService {

    private final OcrDockerRunner dockerRunner;
    private final OcrResultReader resultReader;
    private final GmsChatCompletionClient gmsClient;
    private final S3Uploader s3Uploader;

    @Value("${ocr.host.uploadDir}")
    private String hostUploadDir;

    @Value("${ocr.host.outDir}")
    private String hostOutDir;

    public OcrFlowService(OcrDockerRunner dockerRunner,
                          OcrResultReader resultReader,
                          GmsChatCompletionClient gmsClient,
                          S3Uploader s3Uploader) {
        this.dockerRunner = dockerRunner;
        this.resultReader = resultReader;
        this.gmsClient = gmsClient;
        this.s3Uploader = s3Uploader;
    }

    /**
     * 기존 메서드: InferenceResult만 반환
     */
    public InferenceResult analyzeImage(MultipartFile image) {
        return analyzeImageWithMeta(image).getInference();
    }

    /**
     * Draft 플로우용: 메타데이터(requestId, imageRef, ocrJsonRef) + InferenceResult 반환
     */
    public OcrDraftPayload analyzeImageWithMeta(MultipartFile image) {
        Path uploadDir = Paths.get(hostUploadDir).toAbsolutePath().normalize();
        Path outDir = Paths.get(hostOutDir).toAbsolutePath().normalize();

        try {
            Files.createDirectories(uploadDir);
            Files.createDirectories(outDir);
        } catch (Exception e) {
            throw new RuntimeException("runtime dir create failed", e);
        }

        // 1) 저장
        String requestId = UUID.randomUUID().toString().replace("-", "");
        String safeName = requestId + "_" + sanitize(image.getOriginalFilename());
        Path savedImage = uploadDir.resolve(safeName);

        try (InputStream in = image.getInputStream()) {
            Files.copy(in, savedImage, StandardCopyOption.REPLACE_EXISTING);
        } catch (Exception e) {
            throw new RuntimeException("image save failed", e);
        }

        // 1-1) S3에 원본 이미지 업로드
        String s3Key = "ocr-uploads/" + safeName;
        s3Uploader.upload(image, s3Key);

        // 2) OCR 전 스냅샷
        Set<String> before = listFileNames(outDir);

        // 3) OCR 실행
        dockerRunner.runInferSingle(savedImage, requestId);

        // 4) OCR 결과 json 찾기 (새로 생긴 json 우선)
        Path resultJson = findNewJson(outDir, before)
                .orElseGet(() -> findLatestJson(outDir)
                        .orElseThrow(() -> new RuntimeException("OCR output json not found in: " + outDir)));

        // 5) OCR items 파싱
        List<OcrItem> items = resultReader.readItems(resultJson);

        // 6) GMS 문장복원+감정분석 (무조건 호출)
        InferenceResult inference = gmsClient.postprocess(items);

        // 7) 메타 + InferenceResult 반환
        return OcrDraftPayload.builder()
                .requestId(requestId)
                .imageRef(s3Key)  // S3 key
                .ocrJsonRef(resultJson.toString())
                .inference(inference)
                .build();
    }

    private Set<String> listFileNames(Path dir) {
        try (Stream<Path> s = Files.list(dir)) {
            return s.map(p -> p.getFileName().toString()).collect(Collectors.toSet());
        } catch (Exception e) {
            return Set.of();
        }
    }

    private Optional<Path> findNewJson(Path outDir, Set<String> before) {
        try (Stream<Path> s = Files.list(outDir)) {
            return s.filter(p -> p.getFileName().toString().toLowerCase().endsWith(".json"))
                    .filter(p -> !before.contains(p.getFileName().toString()))
                    .max(Comparator.comparingLong(p -> p.toFile().lastModified()));
        } catch (Exception e) {
            return Optional.empty();
        }
    }

    private Optional<Path> findLatestJson(Path outDir) {
        try (Stream<Path> s = Files.list(outDir)) {
            return s.filter(p -> p.getFileName().toString().toLowerCase().endsWith(".json"))
                    .max(Comparator.comparingLong(p -> p.toFile().lastModified()));
        } catch (Exception e) {
            return Optional.empty();
        }
    }

    private String sanitize(String name) {
        if (name == null) return "image.png";
        return name.replaceAll("[^a-zA-Z0-9._-]", "_");
    }
}
