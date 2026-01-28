package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    List<Meeting> findByStudentId(Long studentId);
}
