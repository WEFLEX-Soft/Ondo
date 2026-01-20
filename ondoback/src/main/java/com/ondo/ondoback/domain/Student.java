package com.ondo.ondoback.domain;

import com.ondo.ondoback.domain.enums.Gender;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;


@Entity
@Getter
@Table(name = "student", uniqueConstraints = {
        @UniqueConstraint(name = "uq_student_classroom_number", columnNames = {"classroom_id", "student_number"})
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Student extends BaseTimeEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classroom_id", nullable = false)
    private Classroom classroom;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = true)
    private Member member;

    // --- 스냅샷 필드 (Member가 삭제되어도 남아야 하는 정보) ---

    @Column(nullable = false, length = 20)
    private String name;

    @Column(nullable = false)
    private Integer studentNumber;

    private LocalDate birthDate;

    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    private Gender gender;

    @Column(length = 500)
    private String memo;

    // 생성자
    private Student(Classroom classroom, Member member, String name, Integer studentNumber, LocalDate birthDate, Gender gender, String memo) {
        this.classroom = classroom;
        this.member = member;
        this.name = name;
        this.studentNumber = studentNumber;
        this.birthDate = birthDate;
        this.gender = gender;
        this.memo = memo;
    }

    // 팩토리 메소드
}
