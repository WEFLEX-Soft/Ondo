package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.Classroom;
import com.ondo.ondoback.domain.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    @Query("select distinct s.classroom from Student s where s.member.id = :memberId")
    List<Classroom> findClassroomsByMemberId(@Param("memberId") Long memberId);

    @Query("select distinct s.classroom from Student s where s.member.id in :memberIds")
    List<Classroom> findClassroomsByMemberIds(@Param("memberIds") Collection<Long> memberIds);

    @Query("select s.classroom.id from Student s where s.member.id = :memberId")
    Optional<Long> findClassroomIdByMemberId(@Param("memberId") Long memberId);

    @Query("select s.member.id from Student s where s.classroom.id = :classroomId and s.member is not null")
    List<Long> findMemberIdsByClassroomId(@Param("classroomId") Long classroomId);
}
