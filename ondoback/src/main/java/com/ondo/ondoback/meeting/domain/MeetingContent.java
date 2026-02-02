package com.ondo.ondoback.meeting.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.meeting.domain.enums.MeetingCategory;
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

//    @Lob
//    @Column(columnDefinition = "LONGTEXT")
//    private String aiSummary;

    @Enumerated(EnumType.STRING)
    @Column(name = "first_category")
    private MeetingCategory firstCategory;

    @Enumerated(EnumType.STRING)
    @Column(name = "second_category")
    private MeetingCategory secondCategory;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String firstSummary;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String secondSummary;


    // 생성자 (팩토리용)

    private MeetingContent(Meeting meeting) {
        this.meeting = meeting;
    }

    private MeetingContent(Meeting meeting, MeetingCategory firstCategory, MeetingCategory secondCategory, String firstSummary, String secondSummary) {
        this.meeting = meeting;
        this.firstCategory = firstCategory;
        this.secondSummary = secondSummary;
        this.firstSummary = firstSummary;
        this.secondCategory = secondCategory;
    }

    public static MeetingContent empty(Meeting meeting) {
        return new MeetingContent(meeting);
    }

    public static MeetingContent of(Meeting meeting, MeetingCategory firstCategory, MeetingCategory secondCategory, String firstSummary, String secondSummary) {
        return new MeetingContent(meeting, firstCategory, secondCategory, firstSummary, secondSummary);
    }


    // 요약 재생성용 - ai에서 필요없다 하면 빼기
    public void updateAiSummary(MeetingCategory firstCategory, MeetingCategory secondCategory, String firstSummary, String secondSummary) {
        this.firstCategory = firstCategory;
        this.secondSummary = secondSummary;
        this.firstSummary = firstSummary;
        this.secondCategory = secondCategory;
    }
}