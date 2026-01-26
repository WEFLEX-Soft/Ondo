package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.dto.request.MeetingContentRequest;
import com.ondo.ondoback.dto.response.MeetingContentResponse;
import com.ondo.ondoback.service.MeetingContentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/meeting-content")
public class MeetingContentController {

    private final MeetingContentService meetingContentService;

    /**
     * STT / 요약 저장 (AI가 생성한 데이터)
     */
    @PostMapping
    public ResponseEntity<ApiResponse<MeetingContentResponse>> save(
            @RequestBody MeetingContentRequest request) {
        ApiResponse<MeetingContentResponse> res = meetingContentService.save(request);
        return ResponseEntity.ok(res);
    }

    /**
     * 상담내용 조회 (STT, 요약, 메모)
     */
    @GetMapping("/{meetingId}")
    public ResponseEntity<ApiResponse<MeetingContentResponse>> findByMeetingId(
            @PathVariable Long meetingId) {
        ApiResponse<MeetingContentResponse> res = meetingContentService.findByMeetingId(meetingId);
        return ResponseEntity.ok(res);
    }

    /**
     * 상담내용 수정 (요약 재생성 시)
     */
    @PutMapping("/{meetingId}")
    public ResponseEntity<ApiResponse<MeetingContentResponse>> updateAiSummary(
            @PathVariable Long meetingId,
            @RequestBody String aiSummary) {
        ApiResponse<MeetingContentResponse> res = meetingContentService.updateAiSummary(meetingId, aiSummary);
        return ResponseEntity.ok(res);
    }

    /**
     * 상담내용 삭제
     */
    @DeleteMapping("/{meetingId}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long meetingId) {
        ApiResponse<Void> res = meetingContentService.deleteByMeetingId(meetingId);
        return ResponseEntity.ok(res);
    }
}
