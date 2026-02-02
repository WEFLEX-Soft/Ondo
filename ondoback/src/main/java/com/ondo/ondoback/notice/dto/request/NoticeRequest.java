package com.ondo.ondoback.notice.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@NoArgsConstructor
public class NoticeRequest {
    
    private Long classroomId;
    private String text;
    private LocalDate noticeDate;
}

