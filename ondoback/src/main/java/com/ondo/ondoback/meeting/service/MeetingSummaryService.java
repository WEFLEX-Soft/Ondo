package com.ondo.ondoback.meeting.service;

import com.ondo.ondoback.meeting.domain.MeetingUtterance;

import java.util.List;

public interface MeetingSummaryService {

    void summaryMeeting(Long meetingId, List<MeetingUtterance> utterances);

    /**
     * 상담일지 초안 생성 (LLM 활용)
     */
    String generateLogDraft(Long meetingId);

    /**
     * AI 상담 포인트 추천 (관찰일지 + 이전 상담 기록 기반)
     */
    List<String> generateConsultationPoints(Long studentId);
}
