package com.ondo.ondoback.domain;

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

    @Column(length = 200)
    private String description;

    // 생성자
    private Classroom(Member teacher, String name, Integer year, String description) {
        this.teacher = teacher;
        this.name = name;
        this.year = year;
        this.description = description;
    }

    // 팩토리 메소드
}