package com.ondo.ondoback.meeting.repository;

import com.ondo.ondoback.meeting.domain.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface MeetingScheduleRepository extends JpaRepository<Schedule, Long> {


    List<Schedule> findByTeacherIdAndStudentId(Long teacherId, Long studentId);

    List<Schedule> findByTeacherId(Long teacherId);

    List<Schedule> findByStudentId(Long studentId);

    List<Schedule> findByStudentIdIn(List<Long> childIds);

    List<Schedule> findByStudent_IdIn(List<Long> studentMemberIds);

    List<Schedule> findByTeacher_Id(Long teacherId);

    List<Schedule> findByStudent_IdInAndScheduledAtBetween(
            List<Long> studentIds,
            LocalDateTime start,
            LocalDateTime end
    );

}
