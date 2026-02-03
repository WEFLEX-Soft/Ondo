package com.ondo.ondoback.meeting.repository;

import com.ondo.ondoback.meeting.domain.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    List<Meeting> findByStudentId(Long studentId);
}
