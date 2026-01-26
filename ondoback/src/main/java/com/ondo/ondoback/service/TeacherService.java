package com.ondo.ondoback.service;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.dto.request.ObservationLogCreateRequest;
import com.ondo.ondoback.dto.request.ObservationLogUpdateRequest;
import com.ondo.ondoback.dto.request.StudentUpdateRequest;
import com.ondo.ondoback.dto.response.*;

import java.util.List;

public interface TeacherService {
    ApiResponse<ObservationLogsResponse> getStudentObservationLogs(Long teacherId, Long studentId);
    ObservationLogResponse writeStudentObservationLog(Long teacherId, Long studentId, ObservationLogCreateRequest req);

    ApiResponse<DiariesResponse> getStudentDiaries(Long teacherId, Long studentId);

    ApiResponse<List<StudentSummaryResponse>> getStudentsInClass(Long teacherId, Long classroomId);

    ObservationLogResponse updateStudentObservationLog(Long teacherId, Long studentId, Long logId, ObservationLogUpdateRequest req);

    void deleteStudentObservationLog(Long teacherId, Long studentId, Long logId);

    StudentDetailResponse getStudentDetailAsTeacher(Long teacherId, Long classroomId, Long studentId);

    StudentDetailResponse updateStudentAsTeacher(Long teacherId, Long classroomId, Long studentId, StudentUpdateRequest req);

    void deleteStudentAsTeacher(Long teacherId, Long classroomId, Long studentId);
}
