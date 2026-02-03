package com.ondo.ondoback.ocr.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

public class OcrDtos {

    public record OcrItem(String text, int[] box) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record OcrResponse(List<OcrItem> results) {}
}
