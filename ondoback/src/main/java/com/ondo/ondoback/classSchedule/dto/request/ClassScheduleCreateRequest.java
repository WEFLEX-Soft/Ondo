package com.ondo.ondoback.classSchedule.dto.request;

import com.ondo.ondoback.classSchedule.domain.enums.ScheduleCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@NoArgsConstructor
public class ClassScheduleCreateRequest {

    @NotNull
    private ScheduleCategory category;

    private Long studentId;

    @NotNull
    private LocalDate date;

    @NotNull
    private LocalTime startTime;

    @NotNull
    private LocalTime endTime;

    @NotBlank
    @Size(max = 80)
    private String title;

    @Size(max = 2000)
    private String content;
}
