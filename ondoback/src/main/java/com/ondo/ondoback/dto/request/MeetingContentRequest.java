package com.ondo.ondoback.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class MeetingContentRequest {
    private Long meetingId;
    private String sttScript;
    private String aiSummary;
}
