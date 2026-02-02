package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.Notice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NoticeRepository extends JpaRepository<Notice, Long> {

    // 교사용 전체 조회
    List<Notice> findAllByOrderByNoticeDateDesc();

    // 학부모용 최근 5건
    List<Notice> findTop5ByOrderByNoticeDateDesc();
}
