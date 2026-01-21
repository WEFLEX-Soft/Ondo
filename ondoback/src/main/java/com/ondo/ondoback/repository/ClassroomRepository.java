package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ClassroomRepository extends JpaRepository<Classroom, Long> {

    List<Classroom> findByTeacher_Id(Long teacherId);

    @Query("select c.id from Classroom c where c.teacher.id = :teacherId")
    List<Long> findIdsByTeacherId(@Param("teacherId") Long teacherId);
}
