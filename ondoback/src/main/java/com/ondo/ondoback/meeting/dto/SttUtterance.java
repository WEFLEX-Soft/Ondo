package com.ondo.ondoback.meeting.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class SttUtterance {
    private String text;
    private float startSec;
    private float endSec;
}

