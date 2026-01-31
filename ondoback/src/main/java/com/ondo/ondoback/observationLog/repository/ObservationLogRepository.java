package com.ondo.ondoback.observationLog.repository;

import com.ondo.ondoback.observationLog.domain.ObservationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ObservationLogRepository extends JpaRepository<ObservationLog, Long> {

    @Query("select o from ObservationLog o where o.student.id = :studentId")
    List<ObservationLog> findLogsByStudentId(@Param("studentId") Long studentId);

    Optional<ObservationLog> findByIdAndStudentIdAndClassroomId(Long id, Long studentId, Long classroomId);
}
