package com.ondo.ondoback.dashboard.dto.response;

import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.member.domain.Member;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TeacherDashboardResponse {
    private Long classroomId;
    private Long teacherId;
    private String teacherUsername;
    private String classroomName;
    private Integer year;
    private String description;

    public static TeacherDashboardResponse from(Classroom c) {
        Member teacher = c.getTeacher();
        return new TeacherDashboardResponse(c.getId(), teacher.getId(), teacher.getUsername(), c.getName(), c.getYear(), c.getDescription());
    }
}