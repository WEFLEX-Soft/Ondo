package com.ondo.ondoback.notice.service;

import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.notice.dto.request.NoticeRequest;
import com.ondo.ondoback.notice.dto.response.NoticeResponse;

import java.util.List;

public interface NoticeService {

    // 교사
    NoticeResponse createNotice(Long teacherId, NoticeRequest request);

    List<NoticeResponse> getAllNotices(Long classroomId);

    NoticeResponse updateNotice(Long teacherId, Long noticeId, NoticeRequest request);

    void deleteNotice(Long teacherId, Long noticeId);

    // 학부모
    List<NoticeResponse> getRecentNotices(Long childId, CustomUserDetails userDetails);
}

