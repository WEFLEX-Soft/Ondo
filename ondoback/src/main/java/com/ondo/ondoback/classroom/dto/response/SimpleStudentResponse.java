package com.ondo.ondoback.classroom.dto.response;

import com.ondo.ondoback.student.domain.Student;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
public class SimpleStudentResponse {
    private Long studentId;
    private int studentNumber;
    private String studentName;
    private String profileImageUrl;

    public static SimpleStudentResponse from(Student s) {
        return new SimpleStudentResponse(s.getId(), s.getStudentNumber(), s.getName(), s.getProfileImageUrl());
    }
}
