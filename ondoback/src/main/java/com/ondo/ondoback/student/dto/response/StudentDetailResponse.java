package com.ondo.ondoback.student.dto.response;

import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.student.domain.BloodType;
import com.ondo.ondoback.student.domain.Gender;
import com.ondo.ondoback.student.domain.Student;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class StudentDetailResponse {

    private Long studentId;
    private Long classroomId;

    private String studentName;
    private Integer studentNumber;
    private LocalDate birthDate;
    private Gender gender;
    private String memo;
    private String profileImageUrl;

    private String address;
    private Double height;
    private Double weight;
    private BloodType bloodType;
    private String allergy;
    private String familyInfo;
    private String dream;
    private String hobby;

    private String parentPhoneNumber;

    private Double ondo;
    private Double recentOndo;

    private Long memberId;
    private String email;

    public static StudentDetailResponse of(Student s, Member parent, Double recentOndo) {
        Member m = s.getMember();
        return new StudentDetailResponse(
                s.getId(),
                s.getClassroom().getId(),
                s.getName(),
                s.getStudentNumber(),
                s.getBirthDate(),
                s.getGender(),
                s.getMemo(),
                s.getProfileImageUrl(),

                s.getAddress(),
                s.getHeight(),
                s.getWeight(),
                s.getBloodType(),
                s.getAllergy(),
                s.getFamilyInfo(),
                s.getDream(),
                s.getHobby(),
                parent.getPhoneNumber(),
                s.getOndo(),
                recentOndo,

                (m == null ? null : m.getId()),
                (m == null ? null : m.getEmail())
        );
    }
}


