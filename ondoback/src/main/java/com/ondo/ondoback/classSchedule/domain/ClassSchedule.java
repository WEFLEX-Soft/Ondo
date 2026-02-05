package com.ondo.ondoback.classSchedule.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.classSchedule.domain.enums.ScheduleCategory;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.student.domain.Student;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Getter
@Table(
        name = "class_schedule",
        indexes = {
                @Index(name = "idx_class_schedule_classroom_date", columnList = "classroom_id,date")
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ClassSchedule extends BaseTimeEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "classroom_id", nullable = false)
    private Classroom classroom;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private Member createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    private Student student;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ScheduleCategory category;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private LocalTime startTime;

    @Column(nullable = false)
    private LocalTime endTime;

    @Column(nullable = false, length = 80)
    private String title;

    @Column(length = 2000)
    private String content;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Version
    private Long version;

    private ClassSchedule(Classroom classroom, Member createdBy, ScheduleCategory category,
                          LocalDate date, LocalTime startTime, LocalTime endTime,
                          String title, String content, Student student) {
        this.classroom = classroom;
        this.createdBy = createdBy;
        this.category = category;
        this.date = date;
        this.startTime = startTime;
        this.endTime = endTime;
        this.title = title;
        this.content = content;
        this.student = student;
    }

    public static ClassSchedule of(Classroom classroom, Member createdBy, ScheduleCategory category,
                                   LocalDate date, LocalTime startTime, LocalTime endTime,
                                   String title, String content, Student student) {
        return new ClassSchedule(classroom, createdBy, category, date, startTime, endTime, title, content, student);
    }

    public void update(ScheduleCategory category, LocalDate date, LocalTime startTime,
                       LocalTime endTime, String title, String content, Student student) {
        this.category = category;
        this.date = date;
        this.startTime = startTime;
        this.endTime = endTime;
        this.title = title;
        this.content = content;
        this.student = student;
    }

    public void softDelete() {
        this.deletedAt = LocalDateTime.now();
    }

    public boolean isDeleted() {
        return deletedAt != null;
    }
}
