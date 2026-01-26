package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.domain.Student;
import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.dto.request.DiaryCreateRequest;
import com.ondo.ondoback.dto.response.DiariesResponse;
import com.ondo.ondoback.dto.response.DiaryResponse;
import com.ondo.ondoback.dto.response.MemberRoleResponse;
import com.ondo.ondoback.dto.response.StudentInfoResponse;
import com.ondo.ondoback.repository.StudentRepository;
import com.ondo.ondoback.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/v1/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;
    private final StudentRepository studentRepository;

    @GetMapping("/{classroomId}/me")
    public ResponseEntity<ApiResponse<StudentInfoResponse>> myInfo(@PathVariable Long classroomId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        Student student = studentRepository.findStudent(myId,classroomId).orElse(null);
        Long sId = student.getId();
        ApiResponse<StudentInfoResponse> res = studentService.myInfo(classroomId, sId);
        return ResponseEntity.status(res.isSuccess() ? 200 : 403).body(res);
    }

    @GetMapping("/{classroomId}/me/diary")
    public ResponseEntity<ApiResponse<DiariesResponse>> myDiaries(@PathVariable Long classroomId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        ApiResponse<DiariesResponse> res = studentService.myDiaries(classroomId, myId);
        return ResponseEntity.ok(res);
    }

    @PostMapping("/{classroomId}/me/diary")
    public ResponseEntity<ApiResponse<DiaryResponse>> writeDiary(@PathVariable Long classroomId, @RequestBody @Valid DiaryCreateRequest req, Authentication authentication ){
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();;
        ApiResponse<DiaryResponse> res = studentService.writeDiary(classroomId, myId, req);
        return ResponseEntity.ok(res);
    }



}
