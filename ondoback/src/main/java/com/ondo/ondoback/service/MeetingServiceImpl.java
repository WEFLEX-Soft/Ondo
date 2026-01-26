package com.ondo.ondoback.service;

import com.ondo.ondoback.common.util.S3Uploader;
import com.ondo.ondoback.domain.Meeting;
import com.ondo.ondoback.repository.MeetingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MeetingServiceImpl implements MeetingService {

    private final MeetingRepository repo;
    private final S3Uploader s3Uploader;

    @Override
    public long save(MultipartFile file, String memo) {
        // 원본 파일명
        String originalName = file.getOriginalFilename();

        // 새 파일명 생성 (날짜_UUID.webm)
        String datePath = LocalDate.now()
                .format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        String newFileName = datePath + "_" + UUID.randomUUID() + ".webm";

        // S3 key 구성
        String s3Key = "records/" + newFileName;

        // S3에 파일 업로드
        s3Uploader.upload(file, s3Key);

        // DB에 메타데이터 저장
        Meeting meeting = Meeting.create(memo, originalName, s3Key);
        return repo.save(meeting).getId();
    }
}