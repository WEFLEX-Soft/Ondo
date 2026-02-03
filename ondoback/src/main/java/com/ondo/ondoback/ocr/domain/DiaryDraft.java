package com.ondo.ondoback.ocr.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.student.domain.Student;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "diary_draft", indexes = {
        @Index(name = "idx_draft_student", columnList = "student_id"),
        @Index(name = "idx_draft_classroom", columnList = "classroom_id")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class DiaryDraft extends BaseTimeEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classroom_id", nullable = false)
    private Classroom classroom;

    @Column(name = "request_id", nullable = false, length = 64)
    private String requestId;

    // 원본 이미지 위치 (S3 key)
    @Column(name = "image_ref", nullable = false, length = 500)
    private String imageRef;

    // OCR 결과 json 위치 (S3 key 또는 로컬 경로)
    @Column(name = "ocr_json_ref", length = 500)
    private String ocrJsonRef;

    // LLM이 완성한 문장
    @Column(name = "draft_content", nullable = false, columnDefinition = "TEXT")
    private String draftContent;

    // LLM confidence (0~1)
    @Column(name = "llm_confidence", nullable = false)
    private Double llmConfidence;

    // 교사 수정 필요 여부
    @Column(name = "needs_review", nullable = false)
    private Boolean needsReview;

    // LLM 감정 분석 결과
    @Column(name = "sentiment", length = 20)
    private String sentiment;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private DraftStatus status;

    private DiaryDraft(Student student, Classroom classroom, String requestId, String imageRef,
                       String ocrJsonRef, String draftContent, Double llmConfidence,
                       Boolean needsReview, String sentiment) {
        this.student = student;
        this.classroom = classroom;
        this.requestId = requestId;
        this.imageRef = imageRef;
        this.ocrJsonRef = ocrJsonRef;
        this.draftContent = draftContent;
        this.llmConfidence = llmConfidence;
        this.needsReview = needsReview;
        this.sentiment = sentiment;
        this.status = DraftStatus.CREATED;
    }

    public static DiaryDraft of(Student student, Classroom classroom, String requestId, String imageRef,
                                String ocrJsonRef, String draftContent, Double llmConfidence,
                                Boolean needsReview, String sentiment) {
        return new DiaryDraft(student, classroom, requestId, imageRef, ocrJsonRef,
                draftContent, llmConfidence, needsReview, sentiment);
    }

    public void markSaved() {
        this.status = DraftStatus.SAVED;
    }

    public void markExpired() {
        this.status = DraftStatus.EXPIRED;
    }

    public enum DraftStatus {
        CREATED,  // 초안 생성됨
        SAVED,    // Diary로 저장 완료
        EXPIRED   // 만료됨
    }
}
