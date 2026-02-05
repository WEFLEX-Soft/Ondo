package com.ondo.ondoback.meeting.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback.meeting.dto.request.MeetingContentRequest;
import com.ondo.ondoback.meeting.dto.response.MeetingContentResponse;
import com.ondo.ondoback.meeting.domain.MeetingUtterance;
import com.ondo.ondoback.meeting.service.MeetingContentService;
import com.ondo.ondoback.meeting.service.MeetingTranscriptService;
import com.ondo.ondoback.meeting.service.SttService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/meeting-content")
public class MeetingContentController {

    private final MeetingContentService meetingContentService;
    private final SttService sttService;
    private final MeetingTranscriptService transcriptService;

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

//    /**
//     * 상담내용 수정 (요약 재생성 시)
//     */
//    @PutMapping("/{meetingId}")
//    public ResponseEntity<ApiResponse<MeetingContentResponse>> updateAiSummary(
//            @PathVariable Long meetingId,
//            @RequestBody String aiSummary) {
//        ApiResponse<MeetingContentResponse> res = meetingContentService.updateAiSummary(meetingId, aiSummary);
//        return ResponseEntity.ok(res);
//    }

    /**
     * 상담내용 삭제
     */
    @DeleteMapping("/{meetingId}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long meetingId) {
        ApiResponse<Void> res = meetingContentService.deleteByMeetingId(meetingId);
        return ResponseEntity.ok(res);
    }

    /**
     * 상담 음성 STT 변환
     * @param meetingId 상담 ID
     * @param file 녹음 파일 (webm)
     */
//    @PostMapping("/{meetingId}/stt")
//    public ResponseEntity<List<Utterance>> convertStt(
//            @PathVariable Long meetingId,
//            @RequestParam("file") MultipartFile file
//    ) {
//        return ResponseEntity.ok(
//                meetingContentService.createStt(meetingId, file)
//        );
//    }

    /**
     * 클라이언트별 녹음 파일 업로드
     * → 변환 → STT → 문장 단위 발화 DB 저장
     */
    @PostMapping(
            value = "/{meetingId}/transcript",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Void> uploadAudio(
            @PathVariable Long meetingId,
            @RequestParam MultipartFile audioFile,   // webm
            @RequestParam Long audioStartEpoch,
            @RequestParam String speakerRole,        // TEACHER, PARENT
            @RequestParam Long speakerId
    ) throws Exception {

        transcriptService.uploadAudioAndProcess(
                meetingId,
                audioFile,
                audioStartEpoch,
                speakerRole,
                speakerId
        );

        return ResponseEntity.ok().build();
    }

    /**
     * 대본 조회 (문장 리스트)
     */
    @GetMapping("/{meetingId}/transcript")
    public ResponseEntity<List<MeetingUtterance>> getTranscript(
            @PathVariable Long meetingId
    ) {
        return ResponseEntity.ok(
                transcriptService.getTranscript(meetingId)
        );
    }


}
