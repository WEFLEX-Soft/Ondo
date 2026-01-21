package com.ondo.ondoback.domain;

import com.ondo.ondoback.domain.enums.Mood;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Getter
@Table(name = "diary")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Diary extends BaseTimeEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classroom_id", nullable = false)
    private Classroom classroom;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "written_date", nullable = false)
    private LocalDate writtenDate;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Mood mood;

    // 생성자
    private Diary(Student student, Classroom classroom, String content, LocalDate writtenDate, Mood mood) {
        this.student = student;      // Member -> Student
        this.classroom = classroom;
        this.content = content;
        this.writtenDate = writtenDate;
        this.mood = mood;
    }

    // 팩토리 메소드
    public static Diary of(Student student, Classroom classroom, String content, LocalDate writtenDate, Mood mood){
        return new Diary(student,classroom,content,writtenDate,mood);
    }
}