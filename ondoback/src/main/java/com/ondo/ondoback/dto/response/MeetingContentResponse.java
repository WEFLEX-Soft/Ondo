package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.MeetingContent;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class MeetingContentResponse {
    private Long meetingContentId;
    private Long meetingId;
    private String sttScript;
    private String aiSummary;
    private String memo;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static MeetingContentResponse from(MeetingContent mc) {
        return new MeetingContentResponse(
                mc.getId(),
                mc.getMeeting().getId(),
                mc.getSttScript(),
                mc.getAiSummary(),
                mc.getMemo(),
                mc.getCreatedAt(),
                mc.getUpdatedAt()
        );
    }
}
