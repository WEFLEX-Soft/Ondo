package com.ondo.ondoback.meeting.repository;

import com.ondo.ondoback.meeting.domain.MeetingContent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MeetingContentRepository extends JpaRepository<MeetingContent, Long> {
    Optional<MeetingContent> findByMeetingId(Long meetingId);

    Optional<MeetingContent> findByMeeting_Id(Long meetingId);
}
