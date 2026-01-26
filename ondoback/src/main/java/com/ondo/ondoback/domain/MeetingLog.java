package com.ondo.ondoback.domain;

import com.ondo.ondoback.domain.Meeting;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "meeting_log")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MeetingLog extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long meetingLogId;

    @OneToOne(fetch = FetchType.LAZY) // 1개만 존재
    @JoinColumn(name = "meeting_id", nullable = false)
    private Meeting meeting;

    @Lob
    @Column(nullable = false)
    private String content;

    // 생성자
    private MeetingLog(Meeting meeting, String content) {
        this.meeting = meeting;
        this.content = content;
    }

    public static MeetingLog of(Meeting meeting, String content) {
        return new MeetingLog(meeting, content);
    }

    // 상담일지 수정
    public void updateContent(String content) {
        this.content = content;
    }
}
