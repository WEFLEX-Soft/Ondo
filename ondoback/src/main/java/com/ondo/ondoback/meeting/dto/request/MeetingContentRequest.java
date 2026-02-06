package com.ondo.ondoback.meeting.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Getter
@NoArgsConstructor
public class MeetingContentRequest {
    private Long meetingId;
    private List<Map<String, String>> categories;

    public MeetingContentRequest(Long meetingId, List<Map<String, String>> categories) {
        this.meetingId = meetingId;
        this.categories = categories;
    }
}
