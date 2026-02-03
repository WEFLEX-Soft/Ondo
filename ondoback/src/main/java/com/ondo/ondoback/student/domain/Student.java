package com.ondo.ondoback.student.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.member.domain.Member;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;


@Entity
@Getter
@Setter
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

    @Column(length = 512)
    private String profileImageUrl;

    @Column(nullable = false)
    private Integer studentNumber;

    private LocalDate birthDate;

    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    private Gender gender;

    @Column(length = 500)
    private String memo;

    private String address; // 주소

    private Double height; // 키 (cm, 소수점 고려)

    private Double weight; // 몸무게 (kg, 소수점 고려)

    @Enumerated(EnumType.STRING)
    @Column(length = 5)
    private BloodType bloodType;

    @Column(length = 500)
    private String allergy; // 알레르기 (정보가 길 수 있으므로 500자)

    @Column(length = 500)
    private String familyInfo; // 가족관계 (단순 텍스트 서술형으로 가정)

    @Column(length = 100)
    private String dream; // 장래희망

    private String hobby; // 취미

    @Column(nullable = false)
    private Double ondo;

    // 생성자
    private Student(Classroom classroom, Member member, String name, Integer studentNumber) {
        this.classroom = classroom;
        this.member = member;
        this.name = name;
        this.studentNumber = studentNumber;
        this.ondo = 50.0;
    }

    // 팩토리 메소드
    public static Student of(Classroom classroom, Member member, String name, Integer studentNumber) {
        Student s = new Student();
        s.setClassroom(classroom);
        s.setMember(member);
        s.setName(name);
        s.setStudentNumber(studentNumber);
        // 필요한 기본값들(성별/생일 null 허용 여부에 따라) 세팅
        return s;
    }

    // 전체를 다 받을 경우
    public static Student of(
            Classroom classroom,
            Member member,
            String name,
            Integer studentNumber,
            Gender gender,
            String memo
    ) {
        Student s = new Student(classroom, member, name, studentNumber);
        s.gender = gender;
        s.memo = memo;
        return s;
    }

    public double updateOndoAverage(Double current, Long count) {
        this.ondo = ((this.ondo * (count - 1)) + current) / count;
        return this.ondo;
    }
}
