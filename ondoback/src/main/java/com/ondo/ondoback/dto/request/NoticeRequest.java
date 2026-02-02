package com.ondo.ondoback.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@NoArgsConstructor
public class NoticeRequest {
    private String text;
    private LocalDate noticeDate;
}

