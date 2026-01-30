package com.ondo.ondoback.dto.request;

import com.ondo.ondoback.domain.MeetingUtterance;
import com.ondo.ondoback.domain.enums.MeetingCategory;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.stream.Collectors;

@Getter
@NoArgsConstructor
public class MeetingContentRequest {
    private Long meetingId;
    private MeetingCategory firstCategory;
    private MeetingCategory secondCategory;
    private String firstSummary;
    private String secondSummary;


    /**
     * 전체 생성자 (서비스 내부용)
     */
    public MeetingContentRequest(Long meetingId, MeetingCategory firstCategory, MeetingCategory secondCategory, String firstSummary, String secondSummary) {
        this.meetingId = meetingId;
        this.firstCategory = firstCategory;
        this.secondSummary = secondSummary;
        this.firstSummary = firstSummary;
        this.secondCategory = secondCategory;
    }

    public static MeetingContentRequest from(
            Long meetingId,
            MeetingCategory firstCategory,
            MeetingCategory secondCategory,
            String firstSummary,
            String secondSummary
    ) {
        return new MeetingContentRequest(
                meetingId,
                firstCategory,
                secondCategory,
                firstSummary,
                secondSummary
        );
    }
}
