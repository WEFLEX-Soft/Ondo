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


    // 상담 일정 조회
//    @Override
//    @Transactional(readOnly = true)
//    public List<MeetingScheduleResponse> getSchedules(Long teacherId, Long studentId) {
//
//        List<Schedule> schedules;
//
//        if (teacherId != null && studentId != null) { // 둘 다 있다면
//            schedules = scheduleRepository.findByTeacherIdAndStudentId(teacherId, studentId);
//        } else if (teacherId != null) { // teacher id만 있다면
//            schedules = scheduleRepository.findByTeacherId(teacherId);
//        } else if (studentId != null) { // student id만 있다면
//            schedules = scheduleRepository.findByStudentId(studentId);
//        } else { // 아무것도 없으면 전체 조회
//            schedules = scheduleRepository.findAll();
//        }
//
//        return schedules.stream()
//                .map(s -> new MeetingScheduleResponse(
//                        s.getId(), // schedule id
//                        s.getStudent().getId(), // student id
//                        s.getStudent().getName(), // student name
//                        s.getScheduledAt() // 스케줄 시간
//                ))
//                .toList();
//    }

    // 상담 일정 조회
//    @Override
//    @Transactional(readOnly = true)
//    public List<MeetingScheduleResponse> getSchedules(Long teacherId, Long parentId) {
//
//        List<Schedule> schedules;
//
//        // 교사 기준 조회
//        if (teacherId != null) {
//            schedules = scheduleRepository.findByTeacherId(teacherId);
//
//            // 학부모 기준 조회 (자녀 여러 명)
//        } else if (parentId != null) {
//
//            // 부모에게 연결된 모든 자녀 ID 조회
//            List<Long> childIds = familyRepository
//                    .findChildIdsByParentId(parentId);
//
//            // 자녀가 없으면 빈 리스트 반환
//            if (childIds.isEmpty()) {
//                return List.of();
//            }
//
//            // 자녀들의 모든 스케줄 조회
//            schedules = scheduleRepository.findByStudentIdIn(childIds);
//
//            // 둘 다 없으면 잘못된 요청
//        } else {
//            throw new IllegalArgumentException("teacherId 또는 parentId 중 하나는 필수입니다.");
//        }
//
//        return schedules.stream()
//                .map(s -> new MeetingScheduleResponse(
//                        s.getId(),                 // scheduleId
//                        s.getStudent().getId(),    // studentId
//                        s.getStudent().getName(),  // studentName
//                        s.getScheduledAt()         // scheduledAt
//                ))
//                .toList();
//    }


    @Override
    @Transactional(readOnly = true)
    public List<MeetingScheduleResponse> getSchedules(Long teacherId, Long parentId) {

        List<Schedule> schedules;

        // =========================
        // 1️⃣ 교사 기준 조회
        // =========================
        if (teacherId != null) {

            schedules = scheduleRepository.findByTeacher_Id(teacherId);

            // =========================
            // 2️⃣ 학부모 기준 조회
            // =========================
        } else if (parentId != null) {

            // (1) 부모 → 자녀 memberId 조회 (FamilyRelation 기준)
            List<Long> childMemberIds =
                    familyRepository.findByParent_Id(parentId).stream()
                            .map(fr -> fr.getChild().getId())
                            .toList();

            if (childMemberIds.isEmpty()) {
                return List.of();
            }

            // (2) memberId → Student 조회
            List<Student> students =
                    studentRepository.findByMember_IdIn(childMemberIds);

            if (students.isEmpty()) {
                return List.of();
            }

            // (3) student memberId 목록
            List<Long> studentMemberIds = students.stream()
                    .map(s -> s.getMember().getId())
                    .toList();

            // (4) Schedule 조회
            schedules = scheduleRepository.findByStudent_IdIn(studentMemberIds);

        } else {
            throw new IllegalArgumentException("teacherId 또는 parentId 중 하나는 필수입니다.");
        }

        // =========================
        // 3️⃣ Schedule → Student 매핑
        // =========================

        List<Long> studentMemberIds = schedules.stream()
                .map(s -> s.getStudent().getId()) // Member ID
                .distinct()
                .toList();

        Map<Long, Student> studentMap =
                studentRepository.findByMember_IdIn(studentMemberIds).stream()
                        .collect(Collectors.toMap(
                                s -> s.getMember().getId(),
                                Function.identity()
                        ));

        // =========================
        // 4️⃣ Response 변환
        // =========================
        return schedules.stream()
                .map(s -> {
                    Student student = studentMap.get(s.getStudent().getId());

                    if (student == null) {
                        throw new IllegalStateException(
                                "Schedule(id=" + s.getId() + ")에 매핑된 Student가 없습니다."
                        );
                    }

                    return new MeetingScheduleResponse(
                            s.getId(),           // scheduleId
                            student.getId(),     // student PK
                            student.getName(),   // 학생 이름 (Student 스냅샷)
                            s.getScheduledAt()
                    );
                })
                .toList();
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

}
