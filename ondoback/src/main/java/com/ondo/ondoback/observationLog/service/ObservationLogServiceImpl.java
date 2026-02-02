package com.ondo.ondoback.observationLog.service;

import com.ondo.ondoback._global.exception.ForbiddenException;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.observationLog.domain.ObservationLog;
import com.ondo.ondoback.observationLog.dto.request.ObservationLogCreateRequest;
import com.ondo.ondoback.observationLog.dto.request.ObservationLogUpdateRequest;
import com.ondo.ondoback.observationLog.dto.response.ObservationLogResponse;
import com.ondo.ondoback.observationLog.repository.ObservationLogRepository;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.repository.StudentRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ObservationLogServiceImpl implements ObservationLogService {
    private final ClassroomRepository classroomRepository;
    private final StudentRepository studentRepository;
    private final ObservationLogRepository observationLogRepository;


    @Override
    public List<ObservationLogResponse> getStudentObservationLogs(Long teacherId, Long studentId) {
        validateTeacherAndStudent(teacherId, studentId);

        return observationLogRepository.findLogsByStudentId(studentId).stream()
                .map(ObservationLogResponse::from)
                .toList();
    }

    private void validateTeacherAndStudent(Long teacherId, Long studentId) {
        Student student = studentRepository.findById(studentId).
                orElseThrow(() -> new NotFoundException("학생 없음."));

        classroomRepository.findById(student.getClassroom().getId())
                .filter(c -> Objects.equals(c.getTeacher().getId(), teacherId))
                .orElseThrow(() -> new ForbiddenException("권한 없음"));
    }

    @Override
    public ObservationLogResponse writeObservation(Long teacherId, Long studentId, ObservationLogCreateRequest req) {

        Student student = studentRepository.findById(studentId).
                orElseThrow(() -> new NotFoundException("학생 없음."));

        Classroom classroom = classroomRepository.findById(student.getClassroom().getId())
                .filter(c -> Objects.equals(c.getTeacher().getId(), teacherId))
                .orElseThrow(() -> new ForbiddenException("권한 없음"));

        ObservationLog log = ObservationLog.of(
                classroom,
                student,
                req.getContent(),
                req.getObservationDate(),
                req.getCategory()
        );

        ObservationLog saved = observationLogRepository.save(log);
        return ObservationLogResponse.from(saved);
    }

    /**
     * 원래 구상한 대로면, 이 때에 ObservationLogHistory 에 수정 전 기록을 등록해줘야하는데 구현 할지 미지수임.
     */
    @Override
    @Transactional
    public ObservationLogResponse updateObservation(Long teacherId, Long studentId, Long logId, ObservationLogUpdateRequest req) {

        Student student = studentRepository.findById(studentId).
                orElseThrow(() -> new NotFoundException("학생 없음."));

        Classroom classroom = classroomRepository.findById(student.getClassroom().getId())
                .filter(c -> Objects.equals(c.getTeacher().getId(), teacherId))
                .orElseThrow(() -> new ForbiddenException("권한 없음"));

        ObservationLog log = observationLogRepository
                .findByIdAndStudentIdAndClassroomId(logId, student.getId(), classroom.getId())
                .orElseThrow(() -> new NotFoundException("해당 관찰기록이 존재하지 않거나 권한이 없습니다."));

        log.update(req.getContent(), req.getObservationDate(), req.getCategory());

        return ObservationLogResponse.from(log);
    }

    @Override
    @Transactional
    public void deleteObservation(Long teacherId, Long studentId, Long logId) {

        Student student = studentRepository.findById(studentId).
                orElseThrow(() -> new NotFoundException("학생 없음."));

        Classroom classroom = classroomRepository.findById(student.getClassroom().getId())
                .filter(c -> Objects.equals(c.getTeacher().getId(), teacherId))
                .orElseThrow(() -> new ForbiddenException("권한 없음"));

        ObservationLog log = observationLogRepository
                .findByIdAndStudentIdAndClassroomId(logId, student.getId(), classroom.getId())
                .orElseThrow(() -> new NotFoundException("해당 관찰기록이 존재하지 않거나 권한이 없습니다."));

        observationLogRepository.delete(log);
    }

}
