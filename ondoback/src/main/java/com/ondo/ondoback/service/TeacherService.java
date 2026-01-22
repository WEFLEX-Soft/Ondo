package com.ondo.ondoback.service;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.dto.request.ObservationLogCreateRequest;
import com.ondo.ondoback.dto.response.DiariesResponse;
import com.ondo.ondoback.dto.response.ObservationLogResponse;
import com.ondo.ondoback.dto.response.ObservationLogsResponse;
import com.ondo.ondoback.dto.response.StudentSummaryResponse;

import java.util.List;

public interface TeacherService {
    ApiResponse<ObservationLogsResponse> getStudentObservationLogs(Long teacherId, Long studentId);
    ObservationLogResponse writeStudentObservationLog(Long teacherId, Long studentId, ObservationLogCreateRequest req);

    ApiResponse<DiariesResponse> getStudentDiaries(Long teacherId, Long studentId);

    ApiResponse<List<StudentSummaryResponse>> getStudentsInClass(Long teacherId, Long classroomId);
}
