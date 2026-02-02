package com.ondo.ondoback.service;

import com.ondo.ondoback.dto.request.NoticeRequest;
import com.ondo.ondoback.dto.response.NoticeResponse;

import java.util.List;

public interface NoticeService {

    // 교사
    void createNotice(Long teacherId, NoticeRequest request);
    List<NoticeResponse> getAllNotices();
    void updateNotice(Long noticeId, NoticeRequest request);
    void deleteNotice(Long noticeId);

    // 학부모
    List<NoticeResponse> getRecentNotices();
}

