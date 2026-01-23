package com.ondo.ondoback.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ClassroomSummaryResponse {
    private Long id;
    private String name;
    private Integer year;
    private String description;
    private TeacherResponse teacher;
    private String myRole; // "TEACHER" | "PARENT" | "STUDENT"
}
