package com.ondo.ondoback.dto.request;


import com.ondo.ondoback.domain.enums.Gender;
import lombok.Getter;

import java.time.LocalDate;

@Getter
public class StudentUpdateRequest {
    private String name;
    private Integer studentNumber;
    private LocalDate birthDate;
    private Gender gender;
    private String memo;
}