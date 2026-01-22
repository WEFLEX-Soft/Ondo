package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Student;
import com.ondo.ondoback.domain.enums.Gender;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class StudentSummaryResponse {
    private Long studentId;      // student 테이블 PK
    private Long memberId;       // 연결된 member (없으면 null)
    private String name;         // 스냅샷 이름
    private Integer studentNumber;
    private Gender gender;

    public static StudentSummaryResponse from(Student s) {
        return new StudentSummaryResponse(
                s.getId(),
                s.getMember() != null ? s.getMember().getId() : null,
                s.getName(),
                s.getStudentNumber(),
                s.getGender()
        );
    }
}
