package com.ondo.ondoback.meeting.service;

import com.ondo.ondoback.meeting.dto.response.MeetingLogResponse;

public interface MeetingLogService {

    // 상담 일지
    public void saveLog(Long meetingId, String content); // 생성

    public MeetingLogResponse getLog(Long meetingId); // 조회

    public void updateLog(Long meetingId, String content); // 수정

    public void deleteLog(Long meetingId); // 삭제
}
