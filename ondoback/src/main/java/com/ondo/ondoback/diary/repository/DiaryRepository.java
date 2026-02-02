package com.ondo.ondoback.diary.repository;

import com.ondo.ondoback.diary.domain.Diary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DiaryRepository extends JpaRepository<Diary, Long> {
    @Query("select d from Diary d where d.student.id = :studentId")
    List<Diary> findDiariesByStudentId(@Param("studentId") Long studentId);
}
