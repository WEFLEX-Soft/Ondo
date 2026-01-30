package com.ondo.ondoback.ocr.controller;

import com.ondo.ondoback.ocr.dto.InferenceResult;
import com.ondo.ondoback.ocr.service.OcrFlowService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/ocr")
public class OcrController {

    private final OcrFlowService ocrFlowService;

    public OcrController(OcrFlowService ocrFlowService) {
        this.ocrFlowService = ocrFlowService;
    }

    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<InferenceResult> analyze(@RequestPart("image") MultipartFile image) {
        InferenceResult result = ocrFlowService.analyzeImage(image);
        return ResponseEntity.ok(result);
    }
}
