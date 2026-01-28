package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.MeetingUtterance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MeetingUtteranceRepository
        extends JpaRepository<MeetingUtterance, Long> {

    List<MeetingUtterance>
    findByMeetingIdOrderByAbsoluteStartAsc(Long meetingId);
}
