package com.ondo.ondoback.ocr.repository;

import com.ondo.ondoback.ocr.domain.DiaryDraft;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DiaryDraftRepository extends JpaRepository<DiaryDraft, Long> {

    Optional<DiaryDraft> findByRequestId(String requestId);

    // 학생별 미완료 Draft 조회
    Optional<DiaryDraft> findFirstByStudentIdAndStatusOrderByCreatedAtDesc(Long studentId, DiaryDraft.DraftStatus status);

    // 학급 전체 미완료 Draft 조회
    List<DiaryDraft> findByClassroomIdAndStatus(Long classroomId, DiaryDraft.DraftStatus status);
}
