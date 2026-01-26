package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.MeetingLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MeetingLogRepository extends JpaRepository<MeetingLog, Long> {

    Optional<MeetingLog> findByMeeting_Id(Long meetingId);
}