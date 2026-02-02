package com.ondo.ondoback.trash.repository;

import com.ondo.ondoback.trash.domain.SelfIntroAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SelfIntroAnswerRepository extends JpaRepository<SelfIntroAnswer, Long> {
    Optional<SelfIntroAnswer> findBySubmission_IdAndField_Id(Long submissionId, Long fieldId);
}
