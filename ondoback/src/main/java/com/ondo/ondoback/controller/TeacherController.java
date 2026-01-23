package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.dto.request.CreateTemplateRequest;
import com.ondo.ondoback.dto.request.ObservationLogCreateRequest;
import com.ondo.ondoback.dto.request.SaveFieldsRequest;
import com.ondo.ondoback.dto.response.*;
import com.ondo.ondoback.service.SelfIntroService;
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
    private final SelfIntroService selfIntroService;

    @GetMapping("/{studentId}/obs")
    public ResponseEntity<ApiResponse<ObservationLogsResponse>> observationInfo(@PathVariable Long studentId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        return ResponseEntity.ok(teacherService.getStudentObservationLogs(myId, studentId));
    }

    @PostMapping("/{studentId}/obs")
    public ResponseEntity<ObservationLogResponse> writeObservationInfo(@PathVariable Long studentId, @RequestBody @Valid ObservationLogCreateRequest req, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        return ResponseEntity.ok(teacherService.writeStudentObservationLog(myId, studentId, req));
    }

    @GetMapping("/{studentId}/diary")
    public ResponseEntity<ApiResponse<DiariesResponse>> diaryInfo(@PathVariable Long studentId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        return ResponseEntity.ok(teacherService.getStudentDiaries(myId, studentId));
    }

    @GetMapping("/{classroomId}/students")
    public ResponseEntity<ApiResponse<List<StudentSummaryResponse>>> getStudentsInfo(@PathVariable Long classroomId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        return ResponseEntity.ok(teacherService.getStudentsInClass(myId, classroomId));
    }

    // 현재 사용하고 있는 자기소개서 템플릿 조회
    @GetMapping("/{classroomId}/self-intro/templates/active")
    public ResponseEntity<ApiResponse<SelfIntroTemplateResponse>> getActiveTemplate(@PathVariable Long classroomId, @RequestParam Integer year) {
        return ResponseEntity.ok(ApiResponse.ok(selfIntroService.getActiveTemplate(classroomId, year)));
    }

    // 사용할 템플릿 초안 생성
    @PostMapping("/{classroomId}/self-intro/templates")
    public ResponseEntity<ApiResponse<SelfIntroTemplateResponse>> createDraftTemplate(@PathVariable Long classroomId, @RequestBody @Valid CreateTemplateRequest req, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long teacherId = customUserDetails.getMemberId();
        return ResponseEntity.status(201).body(ApiResponse.ok(selfIntroService.createDraftTemplate(teacherId, classroomId, req)));
    }

    // 기존 템플릿 복제하여 사용
    @PostMapping("/self-intro/templates/{templateId}/clone")
    public ResponseEntity<ApiResponse<SelfIntroTemplateResponse>> cloneToDraft(@PathVariable Long templateId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long teacherId = customUserDetails.getMemberId();
        return ResponseEntity.status(201).body(ApiResponse.ok(selfIntroService.cloneToDraft(teacherId, templateId)));
    }

    // 템플릿 필드 수정
    @PutMapping("/self-intro/templates/{templateId}/fields")
    public ResponseEntity<ApiResponse<SelfIntroTemplateResponse>> saveFields(@PathVariable Long templateId, @RequestBody @Valid SaveFieldsRequest req, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long teacherId = customUserDetails.getMemberId();
        return ResponseEntity.ok(ApiResponse.ok(selfIntroService.saveFields(teacherId, templateId, req)));
    }

    // 템플릿을 활성화 템플릿으로 변경
    @PostMapping("/self-intro/templates/{templateId}/publish")
    public ResponseEntity<ApiResponse<Void>> publish(@PathVariable Long templateId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long teacherId = customUserDetails.getMemberId();
        selfIntroService.publish(teacherId, templateId);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
