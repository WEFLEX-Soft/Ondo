package com.ondo.ondoback.meeting.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "meeting_utterance")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MeetingUtterance extends BaseTimeEntity {

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false)
    private Meeting meeting;

    @Column(nullable = false)
    private String speakerRole;

    @Column(nullable = false)
    private Long speakerId;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    @Column(name = "absolute_start", nullable = false)
    private Long absoluteStart;

    @Column(name = "duration_ms")
    private Integer durationMs;

    public static MeetingUtterance create(
            Meeting meeting,
            String role, // TEACHER, PARENT
            Long speakerId,
            String content,
            Long absoluteStart,
            Integer durationMs
    ) {
        MeetingUtterance u = new MeetingUtterance();
        u.meeting = meeting;
        u.speakerRole = role;
        u.speakerId = speakerId;
        u.content = content;
        u.absoluteStart = absoluteStart;
        u.durationMs = durationMs;
        return u;
    }
}


