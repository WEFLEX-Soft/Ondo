package com.ondo.ondoback.student.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.student.dto.request.CreateStudentRequest;
import com.ondo.ondoback.student.dto.request.UpdateStudentRequest;
import com.ondo.ondoback.student.dto.response.CreateStudentResponse;
import com.ondo.ondoback.student.dto.response.StudentDetailResponse;
import com.ondo.ondoback.student.service.StudentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;


@Tag(name = "Student", description = "학생 관련 API")
@RestController
@RequestMapping(ApiPath.PATH + "/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CreateStudentResponse> registerStudentToClass(@RequestBody CreateStudentRequest createStudentRequest, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();

        CreateStudentResponse createStudentResponse = studentService.registerStudent(createStudentRequest, myId);
        return ApiResponse.created(createStudentResponse);
    }

    // 엑셀로 학생 일괄 등록하기
    @PostMapping(
            value = "/excel/{classroomId}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE // swagger에서 file 인식
    )
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Void> registerStudentToClassByExcel(@RequestParam MultipartFile file, @PathVariable Long classroomId) {
        studentService.uploadExcel(file, classroomId);
        return ApiResponse.created(null);
    }

    @GetMapping("/{studentId}")
    public ApiResponse<StudentDetailResponse> getStudentDetail(@PathVariable Long studentId, Authentication authentication) {
        Long myId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        StudentDetailResponse studentDetailResponse = studentService.getStudentDetailAsTeacher(myId, studentId);
        return ApiResponse.ok(studentDetailResponse);
    }

    @PatchMapping("/{studentId}")
    public ApiResponse<StudentDetailResponse> updateStudent(@PathVariable Long studentId, @RequestBody UpdateStudentRequest req, Authentication authentication) {
        Long myId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        StudentDetailResponse studentDetailResponse = studentService.updateStudentAsTeacher(myId, studentId, req);
        return ApiResponse.ok(studentDetailResponse);
    }

    @DeleteMapping("/{studentId}")
    public ApiResponse<Void> deleteStudent(@PathVariable Long studentId, Authentication authentication) {
        Long myId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        studentService.deleteStudentAsTeacher(myId, studentId);
        return ApiResponse.ok(null);
    }

    @GetMapping("/me/{classroomId}")
    public ApiResponse<StudentDetailResponse> myInfo(@PathVariable Long classroomId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        StudentDetailResponse studentDetailResponse = studentService.myInfo(classroomId, myId);
        return ApiResponse.ok(studentDetailResponse);
    }

    @PostMapping(
            value = "/{studentId}/profile-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ApiResponse<String> uploadProfileImage(
            @PathVariable Long studentId,
            @RequestParam MultipartFile file,
            Authentication authentication
    ) {
        Long myId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        String imageUrl = studentService.uploadProfileImage(myId, studentId, file);
        return ApiResponse.ok(imageUrl);
    }
}
