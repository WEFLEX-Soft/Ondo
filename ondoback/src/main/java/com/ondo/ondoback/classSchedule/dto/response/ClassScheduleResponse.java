package com.ondo.ondoback.classSchedule.dto.response;

import com.ondo.ondoback.classSchedule.domain.ClassSchedule;
import com.ondo.ondoback.classSchedule.domain.enums.ScheduleCategory;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalTime;

@Getter
public class ClassScheduleResponse {

    private final Long id;
    private final Long classroomId;
    private final ScheduleCategory category;
    private final LocalDate date;
    private final LocalTime startTime;
    private final LocalTime endTime;
    private final String title;
    private final String content;

    private final String studentName;


    private ClassScheduleResponse(Long id, Long classroomId, ScheduleCategory category,
                                  LocalDate date, LocalTime startTime, LocalTime endTime,
                                  String title, String content, String studentName) {
        this.id = id;
        this.classroomId = classroomId;
        this.category = category;
        this.date = date;
        this.startTime = startTime;
        this.endTime = endTime;
        this.title = title;
        this.content = content;
        this.studentName = studentName;
    }

    public static ClassScheduleResponse from(ClassSchedule s) {
        String studentName = null;
        if (s.getStudent() != null) studentName = s.getStudent().getName();
        return new ClassScheduleResponse(
                s.getId(),
                s.getClassroom().getId(),
                s.getCategory(),
                s.getDate(),
                s.getStartTime(),
                s.getEndTime(),
                s.getTitle(),
                s.getContent(),
                studentName
        );
    }
}
