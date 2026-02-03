package com.ondo.ondoback.diary.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.diary.dto.request.CreateDiaryRequest;
import com.ondo.ondoback.diary.dto.response.DiaryResponse;
import com.ondo.ondoback.diary.service.DiaryService;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.dto.response.StudentResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Diary", description = "학생 일기 관련 API")
@RestController
@RequestMapping(ApiPath.PATH + "/diaries")
@RequiredArgsConstructor
public class DiaryController {

    private final DiaryService diaryService;

    @GetMapping("/me/{classroomId}")
    public ApiResponse<List<DiaryResponse>> myDiaries(@PathVariable Long classroomId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        List<DiaryResponse> data = diaryService.myDiaries(classroomId, myId);
        return ApiResponse.ok(data);
    }

    @PostMapping("/me/{classroomId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<DiaryResponse> writeDiary(@PathVariable Long classroomId, @RequestBody @Valid CreateDiaryRequest req, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        DiaryResponse data = diaryService.writeDiary(classroomId, myId, req);
        return ApiResponse.created(data);
    }

    @GetMapping("/{studentId}")
    public ApiResponse<List<DiaryResponse>> diaryInfo(@PathVariable Long studentId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        List<DiaryResponse> data = diaryService.getStudentDiaries(myId, studentId);
        return ApiResponse.ok(data);
    }

    @GetMapping("/teacher/today/{classroomId}")
    public ApiResponse<List<StudentResponse>> notWroteDiary(@PathVariable Long classroomId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long teacherId = customUserDetails.getMemberId();
        List<StudentResponse> data = diaryService.notWroteDiary(classroomId, teacherId);
        return ApiResponse.ok(data);
    }
}
