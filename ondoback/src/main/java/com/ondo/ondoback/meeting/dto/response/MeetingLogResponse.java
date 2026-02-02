package com.ondo.ondoback.meeting.dto.response;

import com.ondo.ondoback.meeting.domain.MeetingLog;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class MeetingLogResponse {

    private Long meetingId;
    private String content;

    public static MeetingLogResponse from(MeetingLog log) {
        return new MeetingLogResponse(
                log.getMeeting().getId(),
                log.getContent()
        );
    }

}