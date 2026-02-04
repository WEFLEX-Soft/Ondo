package com.ondo.ondoback.classSchedule.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.classSchedule.domain.enums.ScheduleCategory;
import com.ondo.ondoback.classSchedule.dto.request.ClassScheduleCreateRequest;
import com.ondo.ondoback.classSchedule.dto.request.ClassScheduleUpdateRequest;
import com.ondo.ondoback.classSchedule.dto.response.ClassScheduleResponse;
import com.ondo.ondoback.classSchedule.service.ClassScheduleService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Tag(name = "ClassSchedule", description = "반 일정 관리 API")
@RestController
@RequestMapping(ApiPath.PATH + "/class-schedules")
@RequiredArgsConstructor
public class ClassScheduleController {

    private final ClassScheduleService classScheduleService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ClassScheduleResponse> create(
            @Valid @RequestBody ClassScheduleCreateRequest req,
            Authentication authentication
    ) {
        Long myId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        return ApiResponse.created(classScheduleService.create(myId, req));
    }

    @PutMapping("/{id}")
    public ApiResponse<ClassScheduleResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody ClassScheduleUpdateRequest req,
            Authentication authentication
    ) {
        Long myId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        return ApiResponse.ok(classScheduleService.update(myId, id, req));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id,
            Authentication authentication
    ) {
        Long myId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        classScheduleService.delete(myId, id);
        return ApiResponse.ok(null);
    }

    // 예: /api/v1/class-schedules?from=2026-02-01&to=2026-02-27&category=WORK
    @GetMapping
    public ApiResponse<List<ClassScheduleResponse>> getRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) ScheduleCategory category,
            Authentication authentication
    ) {
        Long myId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        return ApiResponse.ok(classScheduleService.getRange(myId, from, to, category));
    }

    @GetMapping("/parent/{childId}")
    public ApiResponse<List<ClassScheduleResponse>> getRangeParent(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) ScheduleCategory category,
            @PathVariable Long childId,
            Authentication authentication
    ) {
        Long myId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        return ApiResponse.ok(classScheduleService.getRangeParent(myId, childId, from, to, category));
    }
}
