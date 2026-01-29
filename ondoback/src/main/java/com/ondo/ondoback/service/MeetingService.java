package com.ondo.ondoback.service;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.dto.response.MeetingResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface MeetingService {

    long save(MultipartFile file, String memo, Long studentId, Long parentId, Long teacherId);

    void saveParentRecording(Long meetingId, MultipartFile file);

    String createToken(Long userId, String role, Long studentId, Long classId);

    ApiResponse<MeetingResponse> findById(Long id);

    ApiResponse<List<MeetingResponse>> findAll();

    ApiResponse<List<MeetingResponse>> findByStudentId(Long studentId);

    ApiResponse<Void> deleteById(Long id);
}
