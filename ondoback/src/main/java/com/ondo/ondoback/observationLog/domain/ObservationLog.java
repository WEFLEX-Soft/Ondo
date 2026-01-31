package com.ondo.ondoback.observationLog.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.student.domain.Student;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Getter
@Table(name = "observation_log")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ObservationLog extends BaseTimeEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classroom_id", nullable = false)
    private Classroom classroom;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    // 사건이 발생한 날짜 (작성일과 다를 수 있음)
    @Column(name = "observation_date", nullable = false)
    private LocalDate observationDate;

    // 관찰 영역 (필터링용)
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ObservationCategory category;

    @Version
    private Long version;

    // 생성자
    private ObservationLog(Classroom classroom, Student student, String content, LocalDate observationDate, ObservationCategory category) {
        this.classroom = classroom;
        this.student = student;
        this.content = content;
        this.observationDate = observationDate;
        this.category = category;
    }

    // 팩토리 메소드
    public static ObservationLog of(Classroom classroom, Student student, String content, LocalDate observationDate, ObservationCategory category) {
        return new ObservationLog(classroom, student, content, observationDate, category);
    }

    public void update(String content, LocalDate observationDate, ObservationCategory category) {
        this.content = content;
        this.observationDate = observationDate;
        this.category = category;
    }
}
