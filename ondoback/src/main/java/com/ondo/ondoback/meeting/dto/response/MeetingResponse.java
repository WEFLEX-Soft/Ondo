package com.ondo.ondoback.meeting.dto.response;

import com.ondo.ondoback.meeting.domain.enums.MeetingType;
import com.ondo.ondoback.meeting.domain.Meeting;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class MeetingResponse {
    private Long id;
    private Long teacherId;
    private Long studentId;
    private Long parentId;
    private MeetingType meetingType;
    private String category;
    private Integer meetingDuration;
    private String s3Key;
    private String originalFileName;
    private String memo;
    private LocalDateTime createdAt;

    public static MeetingResponse from(Meeting m) {
        return new MeetingResponse(
                m.getId(),
                m.getTeacher() != null ? m.getTeacher().getId() : null,
                m.getStudent() != null ? m.getStudent().getId() : null,
                m.getParent() != null ? m.getParent().getId() : null,
                m.getMeetingType(),
                m.getCategory(),
                m.getMeetingDuration(),
                m.getS3Key(),
                m.getOriginalFileName(),
                m.getMemo(),
                m.getCreatedAt()
        );
    }
}
