package com.ondo.ondoback.ocr.dto;

import java.util.List;

import static com.ondo.ondoback.ocr.dto.OcrDtos.OcrItem;
import static com.ondo.ondoback.ocr.dto.InferenceDtos.InferenceResult;

public record AnalyzeResponse(
        String fileName,
        String status,              // OK / FAIL
        List<OcrItem> ocr,
        InferenceResult inference,  // 복원+감정 포함
        String error                // 실패 시 메시지
) {}
