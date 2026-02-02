package com.ondo.ondoback.classroom.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.member.domain.Member;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "classroom")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Classroom extends BaseTimeEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id", nullable = false)
    private Member teacher;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = false)
    private Integer year;

    @Column(nullable = false)
    private Integer grade;

    @Column(length = 200)
    private String description;

    // 생성자
    private Classroom(Member teacher, String name, Integer year, Integer grade, String description) {
        this.teacher = teacher;
        this.name = name;
        this.year = year;
        this.description = description;
        this.grade = grade;
    }

    // 팩토리 메소드
    public static Classroom of(Member teacher, String name, Integer year, Integer grade, String description) {
        return new Classroom(teacher, name, year, grade, description);
    }
}