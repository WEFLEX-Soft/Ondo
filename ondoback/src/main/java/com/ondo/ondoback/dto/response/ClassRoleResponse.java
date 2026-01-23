package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Classroom;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ClassRoleResponse {
    Classroom classroom;
    String role;
    String viewType;
}
