package com.ondo.ondoback.domain;

import com.ondo.ondoback.domain.enums.MeetingType;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 상담 기록 통합 엔티티
 * - 참여자 정보 (교사, 학생, 학부모)
 * - 상담 메타 정보 (타입, 카테고리, 시간)
 * - 녹음 파일 정보 (S3)
 */
@Entity
@Getter
@Table(name = "meeting")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 상담 진행 교사
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id")
    private Member teacher;

    // 상담 대상 학생
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    private Member student;

    // 상담 참여 학부모
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private Member parent;

    // 연결된 일정
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "schedule_id")
    private Schedule schedule;

    // 상담 타입 (ONLINE: 비대면, OFFLINE: 대면)
    @Enumerated(EnumType.STRING)
    @Column(name = "meeting_type", length = 20)
    private MeetingType meetingType;

    @Column(length = 50)
    private String category;

    // 상담 시간 (분 단위)
    @Column(name = "meeting_duration")
    private Integer meetingDuration;

    // === 녹음 파일 정보 ===
    // S3 파일 경로
    @Column(name = "s3key")
    private String s3Key;

    // 원본 파일명
    @Column(name = "original_file_name")
    private String originalFileName;

    // === 학부모 녹음 파일 정보 ===
    @Column(name = "s3key_parent")
    private String s3KeyParent;

    @Column(name = "original_file_name_parent")
    private String originalFileNameParent;

    // 생성일시만 저장
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // 메모
    private String memo;

    // 상담 내용 (cascade 삭제)
    @OneToOne(mappedBy = "meeting", cascade = CascadeType.ALL, orphanRemoval = true)
    private MeetingContent meetingContent;

    private Meeting(Member teacher, Member student, Member parent, Schedule schedule,
                    MeetingType meetingType, String category, Integer meetingDuration,
                    String s3Key, String originalFileName, String memo) {
        this.teacher = teacher;
        this.student = student;
        this.parent = parent;
        this.schedule = schedule;
        this.meetingType = meetingType;
        this.category = category;
        this.meetingDuration = meetingDuration;
        this.s3Key = s3Key;
        this.originalFileName = originalFileName;
        this.memo = memo;
    }

    public static Meeting of(Member teacher, Member student, Member parent, Schedule schedule,
                             MeetingType meetingType, String category, Integer meetingDuration,
                             String s3Key, String originalFileName, String memo) {
        return new Meeting(teacher, student, parent, schedule, meetingType, category,
                meetingDuration, s3Key, originalFileName, memo);
    }

    public static Meeting create(String memo, String originalFileName, String s3Key, Member teacher, Member student, Member parent) {
        Meeting m = new Meeting();
        m.teacher = teacher;
        m.student = student;
        m.parent = parent;
        m.memo = memo;
        m.originalFileName = originalFileName;
        m.s3Key = s3Key;
        return m;
    }

    // 녹음 파일 정보 업데이트
    public void updateFileInfo(String s3Key, String originalFileName) {
        this.s3Key = s3Key;
        this.originalFileName = originalFileName;
    }

    // 학부모 녹음 파일 정보 업데이트
    public void updateParentFileInfo(String s3KeyParent, String originalFileNameParent) {
        this.s3KeyParent = s3KeyParent;
        this.originalFileNameParent = originalFileNameParent;
    }

    // 메모 업데이트
    public void updateMemo(String memo) {
        this.memo = memo;
    }
}