package com.ondo.ondoback.meeting.service;

import com.ondo.ondoback.meeting.domain.Meeting;
import com.ondo.ondoback.meeting.domain.MeetingLog;
import com.ondo.ondoback.meeting.dto.response.MeetingLogResponse;
import com.ondo.ondoback.meeting.repository.MeetingLogRepository;
import com.ondo.ondoback.meeting.repository.MeetingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class MeetingLogServiceImpl implements MeetingLogService {

    private final MeetingLogRepository repo;
    private final MeetingRepository meetingRepo;

    @Override
    public void saveLog(Long meetingId, String content) { // 생성

        // 중복 체크
        if (repo.findByMeeting_Id(meetingId).isPresent()) {
            throw new IllegalStateException("이미 상담 기록이 존재합니다.");
        }

        Meeting meeting = meetingRepo.findById(meetingId)
                .orElseThrow(() -> new IllegalStateException("해당 미팅이 존재하지 않습니다."));
        MeetingLog log = MeetingLog.of(meeting, content);
        repo.save(log);
    }

    @Override
    @Transactional(readOnly = true) // 조회
    public MeetingLogResponse getLog(Long meetingId) {

        MeetingLog log = repo.findByMeeting_Id(meetingId)
                .orElseThrow(() -> new IllegalStateException("상담 기록이 없습니다."));

        return MeetingLogResponse.from(log);
    }

    @Override
    public void updateLog(Long meetingId, String content) { // 수정

        MeetingLog log = repo.findByMeeting_Id(meetingId)
                .orElseThrow(() -> new IllegalStateException("상담 기록이 없습니다."));

        log.updateContent(content);

    }

    @Override
    public void deleteLog(Long meetingId) {

        MeetingLog log = repo.findByMeeting_Id(meetingId)
                .orElseThrow(() -> new IllegalStateException("삭제할 상담 기록이 없습니다."));

        repo.delete(log);
    }

}
