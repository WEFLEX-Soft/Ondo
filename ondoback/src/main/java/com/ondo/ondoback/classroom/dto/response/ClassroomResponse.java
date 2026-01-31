package com.ondo.ondoback.classroom.dto.response;

import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.member.domain.Member;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ClassroomResponse {
    private Long classroomId;
    private Long teacherId;
    private String teacherUsername;
    private String name;
    private Integer year;
    private String description;

    public static ClassroomResponse from(Classroom c) {
        Member teacher = c.getTeacher();
        return new ClassroomResponse(c.getId(), teacher.getId(), teacher.getUsername(), c.getName(), c.getYear(), c.getDescription());
    }
}
