package com.ondo.ondoback.classroom.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.classroom.dto.request.CreateClassRequest;
import com.ondo.ondoback.classroom.dto.response.ClassroomResponse;
import com.ondo.ondoback.classroom.dto.response.SimpleStudentResponse;
import com.ondo.ondoback.classroom.service.ClassroomService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@Tag(name = "Classroom", description = "반 관련 API")
@Slf4j
@RestController
@RequestMapping(ApiPath.PATH + "/classrooms")
@RequiredArgsConstructor
public class ClassroomController {

    private final ClassroomService classroomService;

    @GetMapping
    public ApiResponse<List<ClassroomResponse>> getClassrooms(Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        List<ClassroomResponse> classroomSummaryResponses = classroomService.getClassrooms(myId);
        return ApiResponse.ok(classroomSummaryResponses);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ClassroomResponse> createClassRoom(@RequestBody @Valid CreateClassRequest dto, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        ClassroomResponse data = classroomService.createClassroom(myId, dto);
        return ApiResponse.created(data);
    }

    @GetMapping("/{classroomId}/students")
    public ApiResponse<List<SimpleStudentResponse>> getStudentsInTargetClassroom(@PathVariable Long classroomId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        List<SimpleStudentResponse> data = classroomService.getStudentsInTargetClassroom(myId, classroomId);
        return ApiResponse.ok(data);
    }

}
