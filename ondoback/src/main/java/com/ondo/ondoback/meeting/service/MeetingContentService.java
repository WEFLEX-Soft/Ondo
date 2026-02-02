package com.ondo.ondoback.meeting.service;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback.meeting.dto.request.MeetingContentRequest;
import com.ondo.ondoback.meeting.dto.response.MeetingContentResponse;

public interface MeetingContentService {

    ApiResponse<MeetingContentResponse> save(MeetingContentRequest request);

    ApiResponse<MeetingContentResponse> findByMeetingId(Long meetingId);

//    ApiResponse<MeetingContentResponse> updateAiSummary(Long meetingId, String aiSummary);

    ApiResponse<Void> deleteByMeetingId(Long meetingId);

//    public List<Utterance> createStt(Long meetingId, MultipartFile file);
}
