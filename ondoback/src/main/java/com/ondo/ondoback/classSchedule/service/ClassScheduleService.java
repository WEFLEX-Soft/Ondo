package com.ondo.ondoback.classSchedule.service;

import com.ondo.ondoback.classSchedule.domain.enums.ScheduleCategory;
import com.ondo.ondoback.classSchedule.dto.request.ClassScheduleCreateRequest;
import com.ondo.ondoback.classSchedule.dto.request.ClassScheduleUpdateRequest;
import com.ondo.ondoback.classSchedule.dto.response.ClassScheduleResponse;

import java.time.LocalDate;
import java.util.List;

public interface ClassScheduleService {

    ClassScheduleResponse create(Long teacherId, ClassScheduleCreateRequest req);

    ClassScheduleResponse update(Long teacherId, Long id, ClassScheduleUpdateRequest req);

    void delete(Long teacherId, Long id);

    List<ClassScheduleResponse> getRange(Long teacherId, LocalDate from, LocalDate to, ScheduleCategory category);

    List<ClassScheduleResponse> getRangeParent(Long parentId, Long childId, LocalDate from, LocalDate to, ScheduleCategory category);
}
