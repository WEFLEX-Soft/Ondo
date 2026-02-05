package com.ondo.ondoback.classSchedule.service;

import com.ondo.ondoback._global.exception.ForbiddenException;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.classSchedule.domain.ClassSchedule;
import com.ondo.ondoback.classSchedule.domain.enums.ScheduleCategory;
import com.ondo.ondoback.classSchedule.dto.request.ClassScheduleCreateRequest;
import com.ondo.ondoback.classSchedule.dto.request.ClassScheduleUpdateRequest;
import com.ondo.ondoback.classSchedule.dto.response.ClassScheduleResponse;
import com.ondo.ondoback.classSchedule.repository.ClassScheduleRepository;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.familyRelation.repository.FamilyRelationRepository;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.member.repository.MemberRepository;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ClassScheduleServiceImpl implements ClassScheduleService {

    private final ClassScheduleRepository classScheduleRepository;
    private final ClassroomRepository classroomRepository;
    private final MemberRepository memberRepository;
    private final FamilyRelationRepository familyRelationRepository;
    private final StudentRepository studentRepository;

    private Classroom findMyClassroom(Long teacherId) {
        // 너가 올린 Repository에 존재하는 Optional 메서드 사용
        return classroomRepository.findByTeacherIdFetchTeacherDesc(teacherId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "No classroom assigned"));
    }

    private Member findTeacher(Long teacherId) {
        return memberRepository.findById(teacherId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Member not found"));
    }

    @Override
    @Transactional
    public ClassScheduleResponse create(Long teacherId, ClassScheduleCreateRequest req) {

        validateTime(req.getStartTime(), req.getEndTime());

        Classroom classroom = findMyClassroom(teacherId);

        ensureNoOverlap(classroom.getId(),
                req.getDate(),
                req.getStartTime(),
                req.getEndTime(),
                null);

        Member createdBy = findTeacher(teacherId);

        Student student = null;
        if (req.getCategory() == ScheduleCategory.COUNSELING)
            student = studentRepository.findById(req.getStudentId())
                    .orElseThrow(() -> new NotFoundException("없는 학생 입니다."));

        ClassSchedule saved = classScheduleRepository.save(
                ClassSchedule.of(
                        classroom,
                        createdBy,
                        req.getCategory(),
                        req.getDate(),
                        req.getStartTime(),
                        req.getEndTime(),
                        req.getTitle(),
                        req.getContent(),
                        student
                )
        );

        return ClassScheduleResponse.from(saved);
    }

    @Override
    @Transactional
    public ClassScheduleResponse update(Long teacherId, Long id, ClassScheduleUpdateRequest req) {

        validateTime(req.getStartTime(), req.getEndTime());

        Classroom classroom = findMyClassroom(teacherId);

        ClassSchedule schedule = classScheduleRepository.findActiveById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "ClassSchedule not found"));

        Student student = null;
        if (req.getCategory() == ScheduleCategory.COUNSELING)
            student = studentRepository.findById(req.getStudentId())
                    .orElseThrow(() -> new NotFoundException("없는 학생 입니다."));

        if (!schedule.getClassroom().getId().equals(classroom.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your classroom schedule");
        }

        ensureNoOverlap(classroom.getId(),
                req.getDate(),
                req.getStartTime(),
                req.getEndTime(),
                id);

        schedule.update(
                req.getCategory(),
                req.getDate(),
                req.getStartTime(),
                req.getEndTime(),
                req.getTitle(),
                req.getContent(),
                student
        );

        return ClassScheduleResponse.from(schedule);
    }

    @Override
    @Transactional
    public void delete(Long teacherId, Long id) {

        Classroom classroom = findMyClassroom(teacherId);

        ClassSchedule schedule = classScheduleRepository.findActiveById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "ClassSchedule not found"));

        if (!schedule.getClassroom().getId().equals(classroom.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your classroom schedule");
        }

        schedule.softDelete();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClassScheduleResponse> getRange(Long teacherId, LocalDate from, LocalDate to, ScheduleCategory category) {

        if (from == null || to == null || from.isAfter(to)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid date range");
        }

        // 너가 2/01~2/27 조회했다가 걸렸던 부분: 기존엔 31일 제한이 있었음.
        // 제품에서 월단위 조회는 필요하니까 62일로 완화(2달).
        if (from.plusDays(62).isBefore(to)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Range too large (max 62 days)");
        }

        Classroom classroom = findMyClassroom(teacherId);

        return classScheduleRepository.findInRange(classroom.getId(), from, to, category)
                .stream()
                .map(ClassScheduleResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClassScheduleResponse> getRangeParent(Long parentId, Long childId, LocalDate from, LocalDate to, ScheduleCategory category) {

        if (from == null || to == null || from.isAfter(to)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid date range");
        }

        // 너가 2/01~2/27 조회했다가 걸렸던 부분: 기존엔 31일 제한이 있었음.
        // 제품에서 월단위 조회는 필요하니까 62일로 완화(2달).
        if (from.plusDays(62).isBefore(to)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Range too large (max 62 days)");
        }

        if (!familyRelationRepository.existsByChild_IdAndParent_Id(childId, parentId))
            throw new ForbiddenException("가족이 아닙니다.");

        Student student = studentRepository.findByMemberIdDesc(childId)
                .orElseThrow(() -> new NotFoundException("학생을 찾을 수 없습니다."));

        Classroom classroom = student.getClassroom();

        return classScheduleRepository.findInRangeStudent(classroom.getId(), student.getId(), from, to, category)
                .stream()
                .map(ClassScheduleResponse::from)
                .toList();
    }

    private void validateTime(LocalTime start, LocalTime end) {
        if (start == null || end == null || !start.isBefore(end)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "startTime must be before endTime");
        }
    }

    private void ensureNoOverlap(Long classroomId, LocalDate date, LocalTime start, LocalTime end, Long excludeId) {
        boolean conflict = (excludeId == null)
                ? classScheduleRepository.existsOverlappingForCreate(classroomId, date, start, end)
                : classScheduleRepository.existsOverlappingForUpdate(classroomId, date, start, end, excludeId);

        if (conflict) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Schedule overlaps with existing schedule");
        }
    }
}
