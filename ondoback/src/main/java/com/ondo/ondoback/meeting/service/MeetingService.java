package com.ondo.ondoback.meeting.service;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback.meeting.dto.response.MeetingResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface MeetingService {

    long save(MultipartFile file, String memo, Long studentId, Long parentId, Long teacherId);

    String createToken(Long userId, String role, Long studentId, Long classId);

    ApiResponse<MeetingResponse> findById(Long id);

    ApiResponse<List<MeetingResponse>> findAll();

    ApiResponse<List<MeetingResponse>> findByStudentId(Long studentId);

    ApiResponse<Void> deleteById(Long id);
}
