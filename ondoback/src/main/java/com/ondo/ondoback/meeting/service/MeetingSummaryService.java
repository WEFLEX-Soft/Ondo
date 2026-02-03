package com.ondo.ondoback.meeting.service;

import com.ondo.ondoback.meeting.domain.MeetingUtterance;

import java.util.List;

public interface MeetingSummaryService {

    void summaryMeeting(Long meetingId, List<MeetingUtterance> utterances);

    /**
     * 상담일지 초안 생성 (LLM 활용)
     */
    String generateLogDraft(Long meetingId);
}
