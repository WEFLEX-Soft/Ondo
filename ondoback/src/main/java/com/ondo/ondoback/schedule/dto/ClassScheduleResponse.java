package com.ondo.ondoback.schedule.dto;

import com.ondo.ondoback.schedule.domain.ClassSchedule;
import com.ondo.ondoback.schedule.domain.enums.ScheduleCategory;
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

    private ClassScheduleResponse(Long id, Long classroomId, ScheduleCategory category,
                                  LocalDate date, LocalTime startTime, LocalTime endTime,
                                  String title, String content) {
        this.id = id;
        this.classroomId = classroomId;
        this.category = category;
        this.date = date;
        this.startTime = startTime;
        this.endTime = endTime;
        this.title = title;
        this.content = content;
    }

    public static ClassScheduleResponse from(ClassSchedule s) {
        return new ClassScheduleResponse(
                s.getId(),
                s.getClassroom().getId(),
                s.getCategory(),
                s.getDate(),
                s.getStartTime(),
                s.getEndTime(),
                s.getTitle(),
                s.getContent()
        );
    }
}
