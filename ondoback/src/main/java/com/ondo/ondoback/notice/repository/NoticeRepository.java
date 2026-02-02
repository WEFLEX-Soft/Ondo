package com.ondo.ondoback.notice.repository;

import com.ondo.ondoback.notice.domain.Notice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NoticeRepository extends JpaRepository<Notice, Long> {

    // 교사용 전체 조회
    List<Notice> findAllByClassroom_IdOrderByNoticeDateDesc(Long classroomId);

    // 학부모용 최근 5건
    List<Notice> findTop5ByClassroom_IdOrderByNoticeDateDesc(Long classroomId);
}
