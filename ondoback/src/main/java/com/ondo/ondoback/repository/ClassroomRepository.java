package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ClassroomRepository extends JpaRepository<Classroom, Long> {

    // 교사 담당 반 엔티티 목록
    List<Classroom> findByTeacher_Id(Long teacherId);

    // 교사 담당 반 ID 목록
    @Query("select c.id from Classroom c where c.teacher.id = :teacherId")
    List<Long> findIdsByTeacherId(@Param("teacherId") Long teacherId);
}
