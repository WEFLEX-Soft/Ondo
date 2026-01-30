package com.ondo.ondoback.ocr.dto;

import java.util.List;

public record OcrItem(
        List<Integer> box,
        String text
) {}
