package com.ondo.ondoback.service;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.dto.request.MeetingContentRequest;
import com.ondo.ondoback.dto.response.MeetingContentResponse;

public interface MeetingContentService {

    ApiResponse<MeetingContentResponse> save(MeetingContentRequest request);

    ApiResponse<MeetingContentResponse> findByMeetingId(Long meetingId);

    ApiResponse<MeetingContentResponse> updateAiSummary(Long meetingId, String aiSummary);

    ApiResponse<Void> deleteByMeetingId(Long meetingId);
}
