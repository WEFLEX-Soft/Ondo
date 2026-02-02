package com.ondo.ondoback.meeting.service;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.meeting.domain.Meeting;
import com.ondo.ondoback.meeting.domain.MeetingContent;
import com.ondo.ondoback.meeting.dto.request.MeetingContentRequest;
import com.ondo.ondoback.meeting.dto.response.MeetingContentResponse;
import com.ondo.ondoback.meeting.repository.MeetingContentRepository;
import com.ondo.ondoback.meeting.repository.MeetingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Service
@Transactional
@RequiredArgsConstructor
public class MeetingContentServiceImpl implements MeetingContentService {

    private final MeetingContentRepository meetingContentRepository;
    private final MeetingRepository meetingRepository;

    private final SttService sttService;
    private final UtteranceAssembler utteranceAssembler;

    @Override
    public ApiResponse<MeetingContentResponse> save(MeetingContentRequest request) {
        Meeting meeting = meetingRepository.findById(request.getMeetingId()).orElse(null);
        if (meeting == null) {
            throw new NotFoundException("상담 기록이 존재하지 않습니다");
        }

        MeetingContent content = MeetingContent.of(
                meeting,
                request.getFirstCategory(),
                request.getSecondCategory(),
                request.getFirstSummary(),
                request.getSecondSummary()
        );
        MeetingContent saved = meetingContentRepository.save(content);
        return ApiResponse.ok(MeetingContentResponse.from(saved));
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<MeetingContentResponse> findByMeetingId(Long meetingId) {
        MeetingContent content = meetingContentRepository.findByMeetingId(meetingId).orElse(null);
        if (content == null) {
            throw new NotFoundException("상담 내용이 존재하지 않습니다");
        }
        return ApiResponse.ok(MeetingContentResponse.from(content));
    }

//    @Override
//    public ApiResponse<MeetingContentResponse> updateAiSummary(Long meetingId, String aiSummary) {

    /// /        MeetingContent content = meetingContentRepository.findByMeetingId(meetingId).orElse(null);
    /// /        if (content == null) {
    /// /            return ApiResponse.fail("상담 내용이 존재하지 않습니다");
    /// /        }
    /// /
    /// /        content.updateAiSummary(aiSummary);
    /// /        return ApiResponse.ok(MeetingContentResponse.from(content));
//    }
    @Override
    public ApiResponse<Void> deleteByMeetingId(Long meetingId) {
        MeetingContent content = meetingContentRepository.findByMeetingId(meetingId).orElse(null);
        if (content == null) {
            throw new NotFoundException("상담 내용이 존재하지 않습니다");
        }
        meetingContentRepository.delete(content);
        return ApiResponse.ok(null);
    }
}