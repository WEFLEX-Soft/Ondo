package com.ondo.ondoback.ocr.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Getter @Setter
@Component
@ConfigurationProperties(prefix = "ocr")
public class OcrProperties {
    private String containerName;   // e.g. "ocr"
    private String sharedDir;       // e.g. "/shared/input"
    private String command;         // e.g. "python infer.py --image {path} --json-only"
    private int timeoutSeconds = 90;
}
