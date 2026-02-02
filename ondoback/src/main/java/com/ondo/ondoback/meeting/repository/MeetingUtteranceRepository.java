package com.ondo.ondoback.meeting.repository;

import com.ondo.ondoback.meeting.domain.MeetingUtterance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MeetingUtteranceRepository
        extends JpaRepository<MeetingUtterance, Long> {

    List<MeetingUtterance>
    findByMeetingIdOrderByAbsoluteStartAsc(Long meetingId);
}
