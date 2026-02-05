package com.ondo.ondoback.meeting.service;

import com.ondo.ondoback.meeting.domain.Meeting;
import com.ondo.ondoback.meeting.domain.MeetingContent;
import com.ondo.ondoback.meeting.domain.MeetingUtterance;
import com.ondo.ondoback.meeting.dto.SttUtterance;
import com.ondo.ondoback.meeting.repository.MeetingContentRepository;
import com.ondo.ondoback.meeting.repository.MeetingRepository;
import com.ondo.ondoback.meeting.repository.MeetingUtteranceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class MeetingTranscriptService {

    private final MeetingRepository meetingRepo;
    private final MeetingUtteranceRepository utteranceRepo;
    private final GoogleSttService sttService;
    private final AudioConvertService audioConvertService;
    private final MeetingContentService meetingContentService;
    private final MeetingSummaryService meetingSummaryService;
    private final MeetingContentRepository meetingContentRepository;

    /**
     * 오디오 업로드 -> 변환 -> STT -> 문장 단위 발화 저장
     */
    public void uploadAudioAndProcess(
            Long meetingId,
            MultipartFile audioFile,
            Long audioStartEpoch,
            String role,
            Long speakerId
    ) throws Exception {

        Meeting meeting = meetingRepo.findById(meetingId)
                .orElseThrow(() -> new IllegalArgumentException("회의 없음"));

        File webmFile = null;
        File wavFile = null;

        try {
            // 1. webm 저장
            webmFile = audioConvertService.saveTempWebm(audioFile);
            List<SttUtterance> sttResults =
                    sttService.recognize(webmFile);

            // 4. 문장 단위 저장
            for (SttUtterance s : sttResults) {

                long absoluteStartMs =
                        audioStartEpoch + (long) (s.getStartSec() * 1000);

                int durationMs =
                        (int) ((s.getEndSec() - s.getStartSec()) * 1000);

                MeetingUtterance utterance =
                        MeetingUtterance.create(
                                meeting,
                                role,
                                speakerId,
                                s.getText(),
                                absoluteStartMs,
                                durationMs
                        );

                utteranceRepo.save(utterance);
            }

        } finally {
            // 5. 임시 파일 정리
            if (webmFile != null) webmFile.delete();
            if (wavFile != null) wavFile.delete();
        }
    }

    /**
     * 정렬된 대본 조회
     */
    @Transactional(readOnly = true)
    public List<MeetingUtterance> getTranscript(Long meetingId) {
        return utteranceRepo
                .findByMeetingIdOrderByAbsoluteStartAsc(meetingId);
    }

    /**
     * 비동기 STT + AI 요약 처리
     */
    @Async
    @Transactional
    public void processAudioAsync(
            Long meetingId,
            byte[] teacherAudioBytes,
            String teacherFilename,
            Long teacherStartEpoch,
            Long teacherId,
            byte[] parentAudioBytes,
            String parentFilename,
            Long parentStartEpoch,
            Long parentId
    ) {
        log.info("비동기 STT 처리 시작 - meetingId: {}", meetingId);
        log.warn("선생님 시작시간 : {}", teacherStartEpoch);
        log.warn("학부모 시작시간 : {}", parentStartEpoch);

        try {
            // 1. 교사 STT
            if (teacherAudioBytes != null && teacherAudioBytes.length > 0) {
                processAudioBytes(meetingId, teacherAudioBytes, teacherFilename, teacherStartEpoch, "TEACHER", teacherId);
                log.info("교사 STT 완료 - meetingId: {}", meetingId);
            }

            // 2. 학부모 STT
            if (parentAudioBytes != null && parentAudioBytes.length > 0) {
                processAudioBytes(meetingId, parentAudioBytes, parentFilename, teacherStartEpoch, "PARENT", parentId);
                log.info("학부모 STT 완료 - meetingId: {}", meetingId);
            }

            // 3. STT 결과 조회
            List<MeetingUtterance> utterances = getTranscript(meetingId);

            // 4. AI 요약 + 저장
            Meeting meeting = meetingRepo.findById(meetingId)
                    .orElseThrow(() -> new IllegalArgumentException("미팅이 존재하지 않습니다"));

            MeetingContent content = MeetingContent.empty(meeting);
            meetingContentRepository.save(content);

            if (!utterances.isEmpty()) {
                meetingSummaryService.summaryMeeting(meetingId, utterances);
                log.info("AI 요약 완료 - meetingId: {}", meetingId);
            }

            log.info("비동기 STT 처리 완료 - meetingId: {}", meetingId);

        } catch (Exception e) {
            log.error("비동기 STT 처리 실패 - meetingId: {}, error: {}", meetingId, e.getMessage(), e);
        }
    }

    /**
     * byte[] -> 임시파일 -> STT 처리
     */
    private void processAudioBytes(
            Long meetingId,
            byte[] audioBytes,
            String filename,
            Long audioStartEpoch,
            String role,
            Long speakerId
    ) throws Exception {
        Meeting meeting = meetingRepo.findById(meetingId)
                .orElseThrow(() -> new IllegalArgumentException("회의 없음"));

        File tempFile = null;
        try {
            // byte[] → 임시 파일
            tempFile = File.createTempFile("audio_", "_" + filename);
            try (FileOutputStream fos = new FileOutputStream(tempFile)) {
                fos.write(audioBytes);
            }

            // STT
            List<SttUtterance> sttResults = sttService.recognize(tempFile);

            // 문장 단위 저장
            for (SttUtterance s : sttResults) {
                log.warn("utterance time: {}", s.getStartSec());
                long absoluteStartMs = audioStartEpoch + (long) (s.getStartSec() * 1000);
                int durationMs = (int) ((s.getEndSec() - s.getStartSec()) * 1000);

                MeetingUtterance utterance = MeetingUtterance.create(
                        meeting, role, speakerId, s.getText(), absoluteStartMs, durationMs
                );
                utteranceRepo.save(utterance);
            }

        } finally {
            if (tempFile != null) tempFile.delete();
        }
    }
}
