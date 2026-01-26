package com.ondo.ondoback.domain;

import com.ondo.ondoback.domain.Meeting;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "meeting_content")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MeetingContent extends BaseTimeEntity {

//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long meetingContentId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false)
    private Meeting meeting;

    @Lob // 대용량 컨텐츠라는 뜻
    @Column(nullable = false)
    private String sttScript;

    @Lob
    private String aiSummary;

    @Lob
    private String memo;


    // 생성자 (팩토리용)
    private MeetingContent(Meeting meeting, String sttScript, String aiSummary) {
        this.meeting = meeting;
        this.sttScript = sttScript;
        this.aiSummary = aiSummary;
    }

    public static MeetingContent of(Meeting meeting, String sttScript, String aiSummary) {
        return new MeetingContent(meeting, sttScript, aiSummary);
    }

    // 요약 재생성용 - ai에서 필요없다 하면 빼기
    public void updateAiSummary(String aiSummary) {
        this.aiSummary = aiSummary;
    }
}