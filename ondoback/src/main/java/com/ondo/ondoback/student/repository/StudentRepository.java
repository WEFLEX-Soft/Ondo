package com.ondo.ondoback.student.repository;

import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.student.domain.Student;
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

    @Query("select s.classroom.id from Student s where s.id = :studentId")
    Optional<Long> findClassroomIdByStudnetId(@Param("studentId") Long studentId);

    @Query("select s.member.id from Student s where s.classroom.id = :classroomId and s.member is not null")
    List<Long> findMemberIdsByClassroomId(@Param("classroomId") Long classroomId);

    @Query("""
                select s
                from Student s
                left join fetch s.member
                where s.classroom.id = :classroomId
            """)
    List<Student> findByClassroomIdWithMember(@Param("classroomId") Long classroomId);

    @Query("""
                select s
                from Student s
                where s.id = :studentId
                  and s.classroom.id = :classroomId
            """)
    Optional<Student> findByIdAndClassroomId(@Param("studentId") Long studentId, @Param("classroomId") Long classroomId);

    @Query("""
                select s
                from Student s
                where s.member.id = :memberId
                  and s.classroom.id = :classroomId
            """)
    Optional<Student> findByMemberIdAndClassroomId(@Param("memberId") Long memberId, @Param("classroomId") Long classroomId);

    @Query("""
                select s
                from Student s
                where s.member.id = :memberId
                  and s.classroom.id = :classroomId
            """)
    Optional<Student> findStudent(@Param("memberId") Long memberId, @Param("classroomId") Long classroomId);

    @Query("select s.classroom.id from Student s where s.member.id = :memberId")
    Optional<Long> findClassroomIdByMemberId(@Param("memberId") Long memberId);

    @Query("""
                select s
                from Student s  
                left join fetch s.member m
                where s.id = :studentId and s.classroom.id = :classroomId
            """)
    Optional<Student> findByIdAndClassroomIdFetchMember(Long studentId, Long classroomId);

    int countByClassroomId(Long classroomId);

    List<Student> findAllByClassroom_Id(Long classroomId);

    Optional<Student> findByClassroom_IdAndMember_Id(Long classroomId, Long memberId);

    List<Student> findByMember_IdIn(List<Long> studentMemberIds);

    @Query("""
                select s
                from Student s
                join fetch s.member m
                where m.id = :memberId
                order by s.id desc limit 1
            """)
    Optional<Student> findByMemberIdDesc(@Param("memberId") Long memberId);

    List<Student> findByMemberIdInOrderByIdDesc(List<Long> memberIds);

    Optional<Student> findByMember_Id(Long childId);
}
