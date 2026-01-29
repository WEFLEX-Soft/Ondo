package com.ondo.ondoback.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class MyClassroomsResponse {
    private List<ClassroomSummaryResponse> classrooms;
    private String role;
}
