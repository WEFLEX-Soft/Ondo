package com.ondo.ondoback.selfIntro.repository;

import com.ondo.ondoback.selfIntro.domain.SelfIntroQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SelfIntroQuestionRepository extends JpaRepository<SelfIntroQuestion, Long> {


    List<SelfIntroQuestion> findByClassroom_IdAndActiveTrueOrderByOrderNoAsc(Long classroomId);

    @Query("select max(q.orderNo) from SelfIntroQuestion q where q.classroom.id = :classroomId and q.active = true")
    Integer findMaxOrderNoByClassroomId(@Param("classroomId") Long classroomId);

    Optional<SelfIntroQuestion> findByIdAndClassroom_Id(Long id, Long classroomId);
}
