package com.ondo.ondoback.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.student.domain.Student;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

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
    private Student student;

    @Column(name = "schedule_date", nullable = false)
    private LocalDate scheduleDate;

    @Column(name = "schedule_time", nullable = false)
    private LocalTime scheduleTime;

    private Schedule(Member teacher, Student student, LocalDate scheduleDate, LocalTime scheduleTime) {
        this.teacher = teacher;
        this.student = student;
        this.scheduleDate = scheduleDate;
        this.scheduleTime = scheduleTime;
    }

    public static Schedule of(Member teacher, Student student, LocalDate scheduleDate, LocalTime scheduleTime) {
        return new Schedule(teacher, student, scheduleDate, scheduleTime);
    }
}