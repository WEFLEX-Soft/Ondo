package com.ondo.ondoback.student.dto.response;

import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.student.domain.Student;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class StudentResponse {

    private Long id; // 번호
    private Integer studentNumber; // 출석번호
    private String name; // 학생 이름


    public static StudentResponse from(Student s) {
        Member m = s.getMember();
        return new StudentResponse(
                s.getId(),
                s.getStudentNumber(),
                s.getName()
        );
    }
}
