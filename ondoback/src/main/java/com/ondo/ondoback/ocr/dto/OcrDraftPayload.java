package com.ondo.ondoback.ocr.dto;

import lombok.Builder;
import lombok.Getter;

/**
 * OCR 분석 결과 + 메타데이터를 함께 담는 DTO
 * - InferenceResult는 그대로 유지 (LLM 결과)
 * - 추가 메타: requestId, imageRef, ocrJsonRef
 */
@Getter
@Builder
public class OcrDraftPayload {
    private final String requestId;      // 추적용 UUID
    private final String imageRef;       // 저장된 이미지 경로 (S3 key)
    private final String ocrJsonRef;     // OCR 결과 JSON 경로
    private final InferenceResult inference; // LLM 결과 (기존 record)
}
