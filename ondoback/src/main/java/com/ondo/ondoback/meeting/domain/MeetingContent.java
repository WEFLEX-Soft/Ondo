package com.ondo.ondoback.meeting.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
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

    @Column(columnDefinition = "JSON")
    private String categorySummaries;

    // 생성자 (팩토리용)
    private MeetingContent(Meeting meeting) {
        this.meeting = meeting;
    }

    private MeetingContent(Meeting meeting, String categorySummaries){
        this.meeting = meeting;
        this.categorySummaries = categorySummaries;
    }

    public static MeetingContent empty(Meeting meeting) {
        return new MeetingContent(meeting);
    }

    public static MeetingContent of(Meeting meeting, String categorySummaries){
        return new MeetingContent(meeting, categorySummaries);
    }

    // 요약 재생성용
    public void updateCategorySummaries(String categorySummaries){
        this.categorySummaries = categorySummaries;
    }
}