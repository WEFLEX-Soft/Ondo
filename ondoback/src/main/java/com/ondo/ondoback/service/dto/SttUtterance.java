package com.ondo.ondoback.service.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Duration;

@Getter
@AllArgsConstructor
public class SttUtterance {
    private String text;
    private float startSec;
    private float endSec;
}

