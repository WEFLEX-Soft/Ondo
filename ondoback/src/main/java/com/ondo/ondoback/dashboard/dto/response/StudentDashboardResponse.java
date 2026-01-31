package com.ondo.ondoback.dashboard.dto.response;

import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.student.domain.Gender;
import com.ondo.ondoback.student.domain.Student;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class StudentDashboardResponse {
    private Long classroomId;
    private Long teacherId;
    private String teacherUsername;
    private String classroomName;
    private Integer year;
    private String description;

    private String studentName;
    private Integer studentNumber;
    private Gender gender;

    public static StudentDashboardResponse from(Student s) {
        Classroom c = s.getClassroom();
        Member teacher = c.getTeacher();
        return new StudentDashboardResponse(c.getId(), teacher.getId(), teacher.getUsername(), c.getName(), c.getYear(), c.getDescription(), s.getName(), s.getStudentNumber(), s.getGender());
    }
}