package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.dto.request.ObservationLogCreateRequest;
import com.ondo.ondoback.dto.response.DiariesResponse;
import com.ondo.ondoback.dto.response.ObservationLogResponse;
import com.ondo.ondoback.dto.response.ObservationLogsResponse;
import com.ondo.ondoback.dto.response.StudentSummaryResponse;
import com.ondo.ondoback.service.TeacherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/teacher")
@RequiredArgsConstructor
public class TeacherController {

    private final TeacherService teacherService;

    @GetMapping("/{studentId}/obs")
    public ResponseEntity<ApiResponse<ObservationLogsResponse>> observationInfo(@PathVariable Long studentId, Authentication authentication) {
        Long myId = 1L; // TODO auth
        return ResponseEntity.ok(teacherService.getStudentObservationLogs(myId, studentId));
    }

    @PostMapping("/{studentId}/obs")
    public ResponseEntity<ObservationLogResponse> writeObservationInfo(@PathVariable Long studentId, @RequestBody @Valid ObservationLogCreateRequest req, Authentication authentication) {
        Long myId = 1L; // TODO auth
        return ResponseEntity.ok(teacherService.writeStudentObservationLog(myId, studentId, req));
    }

    @GetMapping("/{studentId}/diary")
    public ResponseEntity<ApiResponse<DiariesResponse>> diaryInfo(@PathVariable Long studentId, Authentication authentication) {
        Long myId = 1L; // TODO auth
        return ResponseEntity.ok(teacherService.getStudentDiaries(myId, studentId));
    }

    @GetMapping("/{classroomId}/students")
    public ResponseEntity<ApiResponse<List<StudentSummaryResponse>>> getStudentsInfo(@PathVariable Long classroomId, Authentication authentication) {
        Long myId = 1L; // TODO auth
        return ResponseEntity.ok(teacherService.getStudentsInClass(myId, classroomId));
    }
}
