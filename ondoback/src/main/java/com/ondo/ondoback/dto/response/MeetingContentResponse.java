package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.MeetingContent;
import com.ondo.ondoback.domain.enums.MeetingCategory;
import jakarta.persistence.Column;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Lob;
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
