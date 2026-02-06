package com.ondo.ondoback.diary.repository;

import com.ondo.ondoback.diary.domain.Diary;
import com.ondo.ondoback.student.dto.response.StudentResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DiaryRepository extends JpaRepository<Diary, Long> {
    @Query("select d from Diary d where d.student.id = :studentId")
    List<Diary> findDiariesByStudentId(@Param("studentId") Long studentId);

    @Query("""
                select new com.ondo.ondoback.student.dto.response.StudentResponse(
                    s.id,
                    s.studentNumber,
                    s.name
                )
                from Student s
                where s.classroom.id = :classroomId
                  and not exists (
                      select d
                      from Diary d
                      where d.student = s
                        and d.writtenDate = :writtenDate
                  )
            """)
    List<StudentResponse> findStudentsNotWroteDiary(
            @Param("classroomId") Long classroomId,
            @Param("writtenDate") LocalDate writtenDate
    );

    Optional<Diary> findTopByStudent_IdOrderByCreatedAtDesc(Long studentId);

    Optional<Diary> findTopByStudent_IdOrderByWrittenDateDescCreatedAtDesc(Long studentId);


}