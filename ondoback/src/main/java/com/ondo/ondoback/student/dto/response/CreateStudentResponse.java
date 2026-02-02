package com.ondo.ondoback.student.dto.response;

import com.ondo.ondoback.student.domain.Student;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CreateStudentResponse {
    private Long memberId;
    private Long studentId;
    private String studentName;

    public static CreateStudentResponse from(Student s) {
        return new CreateStudentResponse(s.getMember().getId(), s.getId(), s.getName());
    }
}