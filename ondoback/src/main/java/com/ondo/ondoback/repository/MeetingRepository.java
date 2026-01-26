package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {
}
