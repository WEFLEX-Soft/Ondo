package com.ondo.ondoback.ocr.dto;

import java.util.List;

public record BatchAnalyzeResponse(
        int total,
        int ok,
        int fail,
        List<AnalyzeResponse> results
) {}
