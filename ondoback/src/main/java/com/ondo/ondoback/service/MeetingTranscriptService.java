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

    public void createTranscript(
            Long meetingId,
            MultipartFile audioFile,
            Long audioStartEpoch,
            String role,
            Long speakerId
    ) throws Exception {

        Meeting meeting = meetingRepo.findById(meetingId)
                .orElseThrow(() -> new IllegalArgumentException("회의 없음"));

        File temp = File.createTempFile("audio", ".wav");
        audioFile.transferTo(temp);

        List<SttUtterance> sttResults =
                sttService.recognize(temp);

        for (SttUtterance s : sttResults) {

            long absoluteStart =
                    audioStartEpoch + (long)(s.getStartSec() * 1000);

            int durationMs =
                    (int)((s.getEndSec() - s.getStartSec()) * 1000);

            MeetingUtterance utterance =
                    MeetingUtterance.create(
                            meeting,
                            role,
                            speakerId,
                            s.getText(),
                            absoluteStart,
                            durationMs
                    );

            utteranceRepo.save(utterance);
        }

        temp.delete();
    }

    public List<MeetingUtterance> getTranscript(Long meetingId) {
        return utteranceRepo
                .findByMeetingIdOrderByAbsoluteStartAsc(meetingId);
    }
}

