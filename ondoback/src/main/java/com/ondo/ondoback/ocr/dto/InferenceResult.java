package com.ondo.ondoback.ocr.dto;

import java.util.Map;

public record InferenceResult(
        String reconstructedText,
        String sentiment,              // POSITIVE | NEUTRAL | NEGATIVE
        Map<String, Double> emotions,  // joy/sadness/anger/fear/disgust/surprise...
        Double confidence
) {}
