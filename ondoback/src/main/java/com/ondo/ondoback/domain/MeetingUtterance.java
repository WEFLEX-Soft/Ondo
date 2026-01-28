package com.ondo.ondoback.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Duration;
@Entity
@Getter
@Table(name = "meeting_utterance")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MeetingUtterance extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "meeting_utterance_id")
    private Long id;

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


