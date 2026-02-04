package com.ondo.ondoback.ocr.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * 초안 생성 응답 DTO
 */
@Getter
@Builder
public class DiaryDraftResponse {
    private Long draftId;
    private String requestId;
    private String draftContent;         // LLM 완성 문장
    private Double llmConfidence;        // 신뢰도 (0~1)
    private Boolean needsReview;         // 교사 수정 필요 여부
    private String imageViewUrl;         // 교사용 이미지 URL
    private String sentiment;            // 감정 분석 결과
    private Map<String, Double> emotions; // 세부 감정

    // 미완료 Draft 목록용 추가 필드
    private Long studentId;
    private String studentName;
    private LocalDateTime createdAt;
}
