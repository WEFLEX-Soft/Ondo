package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Classroom;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
public class ClassroomResponse {
    private Long id;
    private Long teacherId;
    private String teacherUsername;
    private String name;
    private Integer year;
    private String description;

    public static ClassroomResponse from(Classroom c) {
        return new ClassroomResponse(
                c.getId(),
                c.getTeacher().getId(),
                c.getTeacher().getUsername(),
                c.getName(),
                c.getYear(),
                c.getDescription()
        );
    }
}
