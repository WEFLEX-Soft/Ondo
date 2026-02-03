package com.ondo.ondoback.schedule.service;

import com.ondo.ondoback.schedule.domain.enums.ScheduleCategory;
import com.ondo.ondoback.schedule.dto.ClassScheduleCreateRequest;
import com.ondo.ondoback.schedule.dto.ClassScheduleResponse;
import com.ondo.ondoback.schedule.dto.ClassScheduleUpdateRequest;

import java.time.LocalDate;
import java.util.List;

public interface ClassScheduleService {

    ClassScheduleResponse create(Long teacherId, ClassScheduleCreateRequest req);

    ClassScheduleResponse update(Long teacherId, Long id, ClassScheduleUpdateRequest req);

    void delete(Long teacherId, Long id);

    List<ClassScheduleResponse> getRange(Long teacherId, LocalDate from, LocalDate to, ScheduleCategory category);
}
