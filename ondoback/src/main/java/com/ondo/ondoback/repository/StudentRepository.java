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

    // 1) 내 memberId로 내가 학생으로 속한 반 목록 (Student.member.id = :memberId)
    @Query("select distinct s.classroom from Student s where s.member.id = :memberId")
    List<Classroom> findClassroomsByMemberId(@Param("memberId") Long memberId);

    // 2) child memberIds로 자녀가 속한 반 목록 (학부모용)
    @Query("select distinct s.classroom from Student s where s.member.id in :memberIds")
    List<Classroom> findClassroomsByMemberIds(@Param("memberIds") Collection<Long> memberIds);

    // 3) memberId가 속한 classroomId 하나 (학생이 반 1개라는 가정일 때)
    @Query("select s.classroom.id from Student s where s.member.id = :memberId")
    Optional<Long> findClassroomIdByMemberId(@Param("memberId") Long memberId);

    // 4) 반에 속한 학생들의 memberId 목록
    //    (Student.member가 null 가능이라서 null 제외)
    @Query("select s.member.id from Student s where s.classroom.id = :classroomId and s.member is not null")
    List<Long> findMemberIdsByClassroomId(@Param("classroomId") Long classroomId);
}
