package com.ondo.ondoback.dashboard.service;

import com.ondo.ondoback.dashboard.dto.response.ParentDashboardResponse;
import com.ondo.ondoback.dashboard.dto.response.StudentDashboardResponse;
import com.ondo.ondoback.dashboard.dto.response.TeacherDashboardResponse;

public interface DashboardService {

    TeacherDashboardResponse getTeacherMain(Long myId);

    StudentDashboardResponse getStudentMain(Long myId);

    ParentDashboardResponse getParentMain(Long myId, Long studentId);
}
