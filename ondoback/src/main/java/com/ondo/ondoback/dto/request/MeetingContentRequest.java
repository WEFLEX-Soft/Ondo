package com.ondo.ondoback.dto.request;

import com.ondo.ondoback.domain.MeetingUtterance;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.stream.Collectors;

@Getter
@NoArgsConstructor
public class MeetingContentRequest {
    private Long meetingId;
    private String aiSummary;

    /**
     * 전체 생성자 (서비스 내부용)
     */
    public MeetingContentRequest(Long meetingId, String aiSummary) {
        this.meetingId = meetingId;
        this.aiSummary = aiSummary;
    }

    public static MeetingContentRequest from(
            Long meetingId,
            String aiSummary
    ) {
        return new MeetingContentRequest(
                meetingId,
                aiSummary
        );
    }
}
