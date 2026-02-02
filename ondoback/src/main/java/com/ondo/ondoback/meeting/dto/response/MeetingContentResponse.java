package com.ondo.ondoback.meeting.dto.response;

import com.ondo.ondoback.meeting.domain.MeetingContent;
import com.ondo.ondoback.meeting.domain.enums.MeetingCategory;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class MeetingContentResponse {
    private Long meetingContentId;
    private Long meetingId;
    private MeetingCategory firstCategory;
    private MeetingCategory secondCategory;
    private String firstSummary;
    private String secondSummary;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static MeetingContentResponse from(MeetingContent mc) {
        return new MeetingContentResponse(
                mc.getId(),
                mc.getMeeting().getId(),
                mc.getFirstCategory(),
                mc.getSecondCategory(),
                mc.getFirstSummary(),
                mc.getSecondSummary(),
                mc.getCreatedAt(),
                mc.getUpdatedAt()
        );
    }
}
