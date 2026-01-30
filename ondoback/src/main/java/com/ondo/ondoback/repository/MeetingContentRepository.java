package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.MeetingContent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MeetingContentRepository extends JpaRepository<MeetingContent, Long> {
    Optional<MeetingContent> findByMeetingId(Long meetingId);
    Optional<MeetingContent> findByMeeting_Id(Long meetingId);
}
