package com.ondo.ondoback.dashboard.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.dashboard.dto.response.ParentDashboardResponse;
import com.ondo.ondoback.dashboard.dto.response.StudentDashboardResponse;
import com.ondo.ondoback.dashboard.dto.response.TeacherDashboardResponse;
import com.ondo.ondoback.dashboard.service.DashboardService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Dashboard", description = "메인 화면 API")
@RestController
@RequestMapping(ApiPath.PATH + "/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/teacher")
    public ApiResponse<TeacherDashboardResponse> getTeacherMainClassroom(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Long myId = userDetails.getMemberId();
        TeacherDashboardResponse data = dashboardService.getTeacherMain(myId);
        return ApiResponse.ok(data);
    }

    @GetMapping("/student")
    public ApiResponse<StudentDashboardResponse> getStudentMainClassroom(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Long myId = userDetails.getMemberId();
        StudentDashboardResponse data = dashboardService.getStudentMain(myId);
        return ApiResponse.ok(data);
    }

    @GetMapping("/parent/{childId}")
    public ApiResponse<ParentDashboardResponse> getParentMainClassroom(@PathVariable Long childId, @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long myId = userDetails.getMemberId();
        ParentDashboardResponse data = dashboardService.getParentMain(myId, childId);
        return ApiResponse.ok(data);
    }
}
