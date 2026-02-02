package com.ondo.ondoback.student.service;

import com.ondo.ondoback.student.dto.request.CreateStudentRequest;
import com.ondo.ondoback.student.dto.request.UpdateStudentRequest;
import com.ondo.ondoback.student.dto.response.CreateStudentResponse;
import com.ondo.ondoback.student.dto.response.StudentDetailResponse;
import org.springframework.web.multipart.MultipartFile;

public interface StudentService {
    CreateStudentResponse registerStudent(CreateStudentRequest request, Long myId);

    StudentDetailResponse getStudentDetailAsTeacher(Long teacherId, Long studentId);

    StudentDetailResponse updateStudentAsTeacher(Long teacherId, Long studentId, UpdateStudentRequest req);

    void deleteStudentAsTeacher(Long teacherId, Long studentId);

    void uploadExcel(MultipartFile file, Long classId);

    StudentDetailResponse myInfo(Long classroomId, Long myId);

    String uploadProfileImage(Long teacherId, Long studentId, MultipartFile file);
}
