package com.ondo.ondoback.selfIntro.repository;

import com.ondo.ondoback.selfIntro.domain.SelfIntroAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SelfIntroAnswerRepository extends JpaRepository<SelfIntroAnswer, Long> {

    List<SelfIntroAnswer> findByStudentId(Long studentId);

    Optional<SelfIntroAnswer> findByStudentIdAndQuestionId(Long studentId, Long questionId);

    List<SelfIntroAnswer> findByStudent_IdAndActiveTrue(Long studentId);
}
