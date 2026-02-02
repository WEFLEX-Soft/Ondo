package com.ondo.ondoback.meeting.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.member.domain.Member;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Getter
@Table(name = "schedule")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Schedule extends BaseTimeEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id", nullable = false)
    private Member teacher;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Member student;

    @Column(name = "scheduled_at", nullable = false)
    private LocalDateTime scheduledAt;

    private Schedule(Member teacher, Member student, LocalDateTime scheduledAt) {
        this.teacher = teacher;
        this.student = student;
        this.scheduledAt = scheduledAt;
    }

    public static Schedule of(Member teacher, Member student, LocalDateTime scheduledAt) {
        return new Schedule(teacher, student, scheduledAt);
    }

    public void update(Member student, LocalDateTime scheduledAt) {
        this.student = student;
        this.scheduledAt = scheduledAt;
    }
}