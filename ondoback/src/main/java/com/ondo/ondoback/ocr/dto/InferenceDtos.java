package com.ondo.ondoback.ocr.dto;

import java.util.List;

public class InferenceDtos {

    public record InferenceResult(
            String reconstructedText,
            Double confidence,
            String sentiment,
            Double sentimentConfidence,
            List<String> emotions,
            String notes
    ) {}
}
