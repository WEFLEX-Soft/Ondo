package com.ondo.ondoback.student.dto.request;


import com.ondo.ondoback.student.domain.Gender;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UpdateStudentRequest {
    private String name;
    private Integer studentNumber;
    private LocalDate birthDate;
    private Gender gender;
    private String memo;
}