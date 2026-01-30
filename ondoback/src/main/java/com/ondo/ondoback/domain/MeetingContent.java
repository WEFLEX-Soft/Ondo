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

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false)
    private Meeting meeting;

//    @Lob // 대용량 컨텐츠라는 뜻
//    @Column(nullable = false, columnDefinition = "LONGTEXT")
//    private String sttScript;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String aiSummary;


    // 생성자 (팩토리용)

    private MeetingContent(Meeting meeting) {
        this.meeting = meeting;
    }

    public static MeetingContent empty(Meeting meeting) {
        return new MeetingContent(meeting);
    }

    private MeetingContent(Meeting meeting, String aiSummary) {
        this.meeting = meeting;
        this.aiSummary = aiSummary;
    }

    public static MeetingContent of(Meeting meeting, String aiSummary) {
        return new MeetingContent(meeting, aiSummary);
    }

    // 요약 재생성용 - ai에서 필요없다 하면 빼기
    public void updateAiSummary(String aiSummary) {
        this.aiSummary = aiSummary;
    }
}