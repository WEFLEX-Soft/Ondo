package com.ondo.ondoback.ocr.service;

import com.ondo.ondoback._global.common.util.S3Uploader;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.diary.domain.Diary;
import com.ondo.ondoback.diary.domain.Mood;
import com.ondo.ondoback.diary.repository.DiaryRepository;
import com.ondo.ondoback.diary.service.AiEmotionService;
import com.ondo.ondoback.ocr.domain.DiaryDraft;
import com.ondo.ondoback.ocr.dto.DiaryDraftResponse;
import com.ondo.ondoback.ocr.dto.InferenceResult;
import com.ondo.ondoback.ocr.dto.OcrDraftPayload;
import com.ondo.ondoback.ocr.repository.DiaryDraftRepository;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;

@Slf4j
@Service
@RequiredArgsConstructor
public class DiaryDraftServiceImpl implements DiaryDraftService {

    private final OcrFlowService ocrFlowService;
    private final StudentRepository studentRepository;
    private final DiaryDraftRepository draftRepository;
    private final DiaryRepository diaryRepository;
    private final S3Uploader s3Uploader;
    private final AiEmotionService aiEmotionService;

    @Value("${diary.autoSaveThreshold:0.80}")
    private double autoSaveThreshold;

    @Override
    @Transactional
    public DiaryDraftResponse createDraft(Long studentId, MultipartFile image) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("student not found: " + studentId));

        Classroom classroom = student.getClassroom();

        // OCR -> LLM 추론 (무조건 실행)
        OcrDraftPayload payload = ocrFlowService.analyzeImageWithMeta(image);
        InferenceResult ir = payload.getInference();

        // record 접근: ir.xxx()
        String draftContent = ir.reconstructedText();
        Double llmConfidence = ir.confidence();
        String sentiment = ir.sentiment();

        // 신뢰도 기반 needsReview 판단
        boolean needsReview = (llmConfidence == null) || (llmConfidence < autoSaveThreshold);

        String imageRef = payload.getImageRef();
        String ocrJsonRef = payload.getOcrJsonRef();
        String requestId = payload.getRequestId();

        log.info("[DiaryDraft] studentId={}, requestId={}, confidence={}, needsReview={}",
                studentId, requestId, llmConfidence, needsReview);

        // DiaryDraft 저장
        DiaryDraft draft = DiaryDraft.of(
                student, classroom, requestId, imageRef, ocrJsonRef,
                draftContent, llmConfidence != null ? llmConfidence : 0.0,
                needsReview, sentiment
        );
        draftRepository.save(draft);

        // 이미지 URL 생성 (S3 presigned URL)
        String imageViewUrl = s3Uploader.getPresignedUrl(imageRef);

        return DiaryDraftResponse.builder()
                .draftId(draft.getId())
                .requestId(requestId)
                .draftContent(draftContent)
                .llmConfidence(llmConfidence)
                .needsReview(needsReview)
                .imageViewUrl(imageViewUrl)
                .sentiment(sentiment)
                .emotions(ir.emotions())
                .build();
    }

    @Override
    @Transactional
    public Long saveDiaryFromDraft(Long draftId, String finalContent) {
        DiaryDraft draft = draftRepository.findById(draftId)
                .orElseThrow(() -> new RuntimeException("draft not found: " + draftId));

        if (draft.getStatus() != DiaryDraft.DraftStatus.CREATED) {
            throw new RuntimeException("draft already processed: " + draft.getStatus());
        }

        String contentToSave;

        if (Boolean.TRUE.equals(draft.getNeedsReview())) {
            // 신뢰도 낮음 → 교사 수정 필수
            if (finalContent == null || finalContent.isBlank()) {
                throw new RuntimeException("needsReview=true: finalContent is required");
            }
            contentToSave = finalContent.trim();
        } else {
            // 자동 저장 가능: finalContent 없으면 draftContent 그대로
            contentToSave = (finalContent == null || finalContent.isBlank())
                    ? draft.getDraftContent()
                    : finalContent.trim();
        }

        LocalDate writtenDate = LocalDate.now();

//        // AI 감정 분석 결과를 mood로 사용 (OCR 일기는 학생 선택 없음)
//        Mood aiEmotion = mapSentimentToMood(draft.getSentiment());

        // Diary 생성 (mood = AI 분석 결과)
        Student student = draft.getStudent();
        Diary diary = Diary.of(student, draft.getClassroom(), contentToSave, writtenDate, Mood.NONE);

        Long studentId = student.getId();
        aiEmotionService.analyzeDiaryEmotion(diary, studentId);

        diaryRepository.save(diary);

        // Draft 상태 변경
        draft.markSaved();

        log.info("[DiaryDraft->Diary] draftId={}, diaryId={}", draft.getId(), diary.getId());

        return diary.getId();
    }

    /**
     * LLM sentiment → Mood enum 매핑
     * POSITIVE → HAPPY, NEUTRAL → NORMAL, NEGATIVE → SAD
     */
    private Mood mapSentimentToMood(String sentiment) {
        if (sentiment == null) return null;
        return switch (sentiment.toUpperCase()) {
            case "POSITIVE" -> Mood.HAPPY;
            case "NEUTRAL" -> Mood.NORMAL;
            case "NEGATIVE" -> Mood.SAD;
            default -> {
                log.warn("Unknown sentiment: {}", sentiment);
                yield null;
            }
        };
    }
}
