package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.Classroom;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ClassroomRepository extends JpaRepository<Classroom, Long> {

    @EntityGraph(attributePaths = {"teacher"})
    List<Classroom> findByTeacher_Id(Long teacherId);

    @Query("select c.id from Classroom c where c.teacher.id = :teacherId")
    List<Long> findIdsByTeacherId(@Param("teacherId") Long teacherId);

    @Query(" select c from Classroom c join fetch c.teacher where c.teacher.id = :teacherId")
    Classroom findClassroomByTeacherIdFetchTeacher(@Param("teacherId") Long teacherId);

    @Query("""
        select c
        from Classroom c
        join fetch c.teacher t
        where t.id = :teacherId
    """)
    Optional<Classroom> findByTeacherIdFetchTeacher(@Param("teacherId") Long teacherId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Classroom c where c.id = :id")
    Classroom lockById(@Param("id") Long id);

    Optional<Classroom> findByIdAndTeacherId(Long classroomId, Long teacherId);

    boolean existsByIdAndTeacherId(Long classroomId, Long teacherId);

    boolean existsByYearAndTeacherId(Integer year, Long teacherId);

    boolean existsByYearAndTeacher_IdAndId(Integer year, Long teacherId, Long classroomId);
}
