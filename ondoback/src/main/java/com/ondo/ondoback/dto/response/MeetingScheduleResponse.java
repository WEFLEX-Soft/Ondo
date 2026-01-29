package com.ondo.ondoback.dto.response;

import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Getter
public class MeetingScheduleResponse {

    private Long scheduleId;
    private Long studentId;
    private String studentName;
    private String scheduledAt;

    public MeetingScheduleResponse(
            Long scheduleId,
            Long studentId,
            String studentName,
            LocalDateTime scheduledAt
    ) {
        this.scheduleId = scheduleId;
        this.studentId = studentId;
        this.studentName = studentName;
        this.scheduledAt = scheduledAt
                .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"));
    }
}
