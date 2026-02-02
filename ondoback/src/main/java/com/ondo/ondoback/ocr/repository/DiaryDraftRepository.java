package com.ondo.ondoback.ocr.repository;

import com.ondo.ondoback.ocr.domain.DiaryDraft;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DiaryDraftRepository extends JpaRepository<DiaryDraft, Long> {

    Optional<DiaryDraft> findByRequestId(String requestId);
}
