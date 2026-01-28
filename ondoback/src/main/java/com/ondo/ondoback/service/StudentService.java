package com.ondo.ondoback.service;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.dto.request.DiaryCreateRequest;
import com.ondo.ondoback.dto.response.DiariesResponse;
import com.ondo.ondoback.dto.response.DiaryResponse;
import com.ondo.ondoback.dto.response.StudentDetailResponse;
import com.ondo.ondoback.dto.response.StudentInfoResponse;
import org.springframework.web.multipart.MultipartFile;

public interface StudentService {
    void registerStudent(Long classId, Long l);
    void uploadExcel(MultipartFile file, Long classId);
    ApiResponse<StudentInfoResponse> myInfo(Long classroomId, Long myId);
    ApiResponse<DiariesResponse> myDiaries(Long classroomId, Long myId);
    ApiResponse<DiaryResponse> writeDiary(Long classroomId, Long myId, DiaryCreateRequest req);
    StudentDetailResponse getStudentDetail(Long classroomId, Long studentId, Long myId);
}
