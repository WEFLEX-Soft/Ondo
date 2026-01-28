package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.Meeting;
import com.ondo.ondoback.domain.MeetingUtterance;
import com.ondo.ondoback.repository.MeetingRepository;
import com.ondo.ondoback.repository.MeetingUtteranceRepository;
import com.ondo.ondoback.service.dto.SttUtterance;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class MeetingTranscriptService {

    private final MeetingRepository meetingRepo;
    private final MeetingUtteranceRepository utteranceRepo;
    private final GoogleSttService sttService;
    private final AudioConvertService audioConvertService;

    /**
     * 오디오 업로드 → 변환 → STT → 문장 단위 발화 저장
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

            System.out.println("############ 1번 완료");
            // 2. webm → wav
            //wavFile = audioConvertService.convertWebmToWav(webmFile);
            //System.out.println("############ 2번 완료");

            // 3. STT
//            List<SttUtterance> sttResults =
//                    sttService.recognize(wavFile);

            List<SttUtterance> sttResults =
                    sttService.recognize(webmFile);
            System.out.println("############ 3번 완료");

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
}
