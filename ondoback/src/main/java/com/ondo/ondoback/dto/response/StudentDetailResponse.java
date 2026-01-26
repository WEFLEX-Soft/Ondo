package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.Student;
import com.ondo.ondoback.domain.enums.Gender;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class StudentDetailResponse {

    private Long id;
    private Long classroomId;

    private String name;
    private Integer studentNumber;
    private LocalDate birthDate;
    private Gender gender;
    private String memo;

    private Long memberId;
    private String memberEmail;

    public static StudentDetailResponse from(Student s) {
        Member m = s.getMember();
        return new StudentDetailResponse(
                s.getId(),
                s.getClassroom().getId(),
                s.getName(),
                s.getStudentNumber(),
                s.getBirthDate(),
                s.getGender(),
                s.getMemo(),
                (m == null ? null : m.getId()),
                (m == null ? null : m.getEmail())
        );
    }
}


