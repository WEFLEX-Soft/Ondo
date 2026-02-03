package com.ondo.ondoback.meeting.service;

import com.ondo.ondoback.familyRelation.repository.FamilyRelationRepository;
import com.ondo.ondoback.meeting.domain.Schedule;
import com.ondo.ondoback.meeting.dto.request.MeetingScheduleRequest;
import com.ondo.ondoback.meeting.dto.response.MeetingScheduleResponse;
import com.ondo.ondoback.meeting.repository.MeetingScheduleRepository;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.member.repository.MemberRepository;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MeetingScheduleServiceImpl implements MeetingScheduleService {


    private final MeetingScheduleRepository scheduleRepository;
    private final MemberRepository memberRepository;
    private final StudentRepository studentRepository;
    private final FamilyRelationRepository familyRepository;

    //상담 일정 생성
    @Override
    public void createSchedule(MeetingScheduleRequest request) {

        // 존재하는 member인지 검증
        Member teacher = memberRepository.findById(request.getTeacherId())
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 교사입니다."));

        Member student = memberRepository.findById(request.getStudentId())
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 학생입니다."));

        Schedule schedule = Schedule.of(teacher, student, request.getScheduledAt());
        scheduleRepository.save(schedule);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MeetingScheduleResponse> getSchedules(Long teacherId) {

        List<Schedule> schedules =
                scheduleRepository.findByTeacher_Id(teacherId);

        return mapToResponse(schedules);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MeetingScheduleResponse> getTodaySchedules(Long parentId) {

        // 1️⃣ 부모 → 자녀 memberId 조회
        List<Long> childMemberIds =
                familyRepository.findByParent_Id(parentId).stream()
                        .map(fr -> fr.getChild().getId())
                        .toList();

        if (childMemberIds.isEmpty()) {
            return List.of();
        }

        // 2️⃣ memberId → Student 조회
        List<Student> students =
                studentRepository.findByMember_IdIn(childMemberIds);

        if (students.isEmpty()) {
            return List.of();
        }

        // 3️⃣ student memberId 목록
        List<Long> studentMemberIds = students.stream()
                .map(s -> s.getMember().getId())
                .toList();

        // 4️⃣ Schedule 조회
        LocalDate today = LocalDate.now();

        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = today.plusDays(1).atStartOfDay();

        List<Schedule> schedules = scheduleRepository
                .findByStudent_IdInAndScheduledAtBetween(
                        studentMemberIds,
                        start,
                        end
                );

        return mapToResponse(schedules);
    }



    // 상담 일정 수정
    @Override
    public void updateSchedule(Long scheduleId, MeetingScheduleRequest request) {

        // 존재하는 일정인지 확인
        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 일정입니다."));

        // 존재하는 학생인지 확인
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 학생입니다."));

        schedule.update(student.getMember(), request.getScheduledAt());
    }

    // 상담 일정 삭제
    @Override
    public void deleteSchedule(Long scheduleId) {

        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 일정입니다."));
        scheduleRepository.delete(schedule);
    }

    private List<MeetingScheduleResponse> mapToResponse(List<Schedule> schedules) {

        if (schedules.isEmpty()) {
            return List.of();
        }

        List<Long> studentMemberIds = schedules.stream()
                .map(s -> s.getStudent().getId())
                .distinct()
                .toList();

        Map<Long, Student> studentMap =
                studentRepository.findByMember_IdIn(studentMemberIds).stream()
                        .collect(Collectors.toMap(
                                s -> s.getMember().getId(),
                                Function.identity()
                        ));

        return schedules.stream()
                .map(s -> {
                    Student student = studentMap.get(s.getStudent().getId());

                    if (student == null) {
                        throw new IllegalStateException(
                                "Schedule(id=" + s.getId() + ")에 매핑된 Student가 없습니다."
                        );
                    }

                    return new MeetingScheduleResponse(
                            s.getId(),
                            student.getId(),
                            student.getName(),
                            s.getScheduledAt()
                    );
                })
                .toList();
    }

}
