package com.ondo.ondoback.meeting.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class AiSummaryResponse {
    String primaryCategory;
    String secondaryCategory;
    String primarySummary;
    String secondarySummary;
}

