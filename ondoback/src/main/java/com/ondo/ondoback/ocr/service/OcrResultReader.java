package com.ondo.ondoback.ocr.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ondo.ondoback.ocr.dto.OcrItem;
import org.springframework.stereotype.Component;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

@Component
public class OcrResultReader {

    private final ObjectMapper om = new ObjectMapper();

    public List<OcrItem> readItems(Path jsonPath) {
        try {
            String s = Files.readString(jsonPath);
            return om.readValue(s, new TypeReference<List<OcrItem>>() {
            });
        } catch (Exception e) {
            throw new RuntimeException("OCR json read failed: " + jsonPath, e);
        }
    }
}
