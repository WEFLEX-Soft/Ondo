package com.ondo.ondoback.classSchedule.repository;

import com.ondo.ondoback.classSchedule.domain.ClassSchedule;
import com.ondo.ondoback.classSchedule.domain.enums.ScheduleCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface ClassScheduleRepository extends JpaRepository<ClassSchedule, Long> {

    @Query("select s from ClassSchedule s where s.id = :id and s.deletedAt is null")
    Optional<ClassSchedule> findActiveById(@Param("id") Long id);

    @Query("""
                select (count(s) > 0)
                from ClassSchedule s
                where s.deletedAt is null
                  and s.classroom.id = :classroomId
                  and s.date = :date
                  and (s.startTime < :endTime and s.endTime > :startTime)
            """)
    boolean existsOverlappingForCreate(
            @Param("classroomId") Long classroomId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

    @Query("""
                select (count(s) > 0)
                from ClassSchedule s
                where s.deletedAt is null
                  and s.classroom.id = :classroomId
                  and s.date = :date
                  and s.id <> :excludeId
                  and (s.startTime < :endTime and s.endTime > :startTime)
            """)
    boolean existsOverlappingForUpdate(
            @Param("classroomId") Long classroomId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("excludeId") Long excludeId
    );

    @Query("""
                select s
                from ClassSchedule s
                where s.deletedAt is null
                  and s.classroom.id = :classroomId
                  and s.date between :from and :to
                  and (:category is null or s.category = :category)
                order by s.date asc, s.startTime asc
            """)
    List<ClassSchedule> findInRange(
            @Param("classroomId") Long classroomId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("category") ScheduleCategory category
    );

    @Query("""
                select s
                from ClassSchedule s
                where s.deletedAt is null
                  and s.classroom.id = :classroomId
                  and s.student.id = :studentId
                  and s.date between :from and :to
                  and (:category is null or s.category = :category)
                order by s.date asc, s.startTime asc
            """)
    List<ClassSchedule> findInRangeStudent(
            @Param("classroomId") Long classroomId,
            @Param("studentId") Long studentId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("category") ScheduleCategory category
    );
}
