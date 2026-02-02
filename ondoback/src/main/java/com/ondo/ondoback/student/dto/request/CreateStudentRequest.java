package com.ondo.ondoback.student.dto.request;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CreateStudentRequest {

    private Long classroomId;
    private String studentAccountId;
}
