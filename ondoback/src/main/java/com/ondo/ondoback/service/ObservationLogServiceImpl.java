package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.Classroom;
import com.ondo.ondoback.domain.ObservationLog;
import com.ondo.ondoback.domain.Student;
import com.ondo.ondoback.dto.request.ObservationLogCreateRequest;
import com.ondo.ondoback.dto.request.ObservationLogUpdateRequest;
import com.ondo.ondoback.repository.ClassroomRepository;
import com.ondo.ondoback.repository.ObservationLogRepository;
import com.ondo.ondoback.repository.StudentRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ObservationLogServiceImpl implements ObservationLogService{
    private final ClassroomRepository classroomRepository;
    private final StudentRepository studentRepository;
    private final ObservationLogRepository observationLogRepository;

    public ObservationLog writeObservation(Long teacherId, Long studentId, ObservationLogCreateRequest req) {

        Classroom classroom = classroomRepository.findByTeacherIdFetchTeacher(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("담당 반이 없거나 권한이 없습니다."));

        Student student = studentRepository.findByIdAndClassroomId(studentId, classroom.getId())
                .orElseThrow(() -> new IllegalArgumentException("해당 학생이 반에 존재하지 않습니다."));

        ObservationLog log = ObservationLog.of(
                classroom,
                student,
                req.getContent(),
                req.getObservationDate(),
                req.getCategory()
        );

        return observationLogRepository.save(log);
    }

    @Transactional
    public ObservationLog updateObservation(Long teacherId, Long studentId, Long logId, ObservationLogUpdateRequest req) {

        Classroom classroom = classroomRepository.findByIdAndTeacherId(studentRepository.findById(studentId).orElseThrow(() -> new IllegalArgumentException("학생 없음")).getClassroom().getId(), teacherId)
                .orElseThrow(() -> new IllegalArgumentException("담당 반이 없거나 권한이 없습니다."));

        Student student = studentRepository.findByIdAndClassroomId(studentId, classroom.getId())
                .orElseThrow(() -> new IllegalArgumentException("해당 학생이 반에 존재하지 않습니다."));

        ObservationLog log = observationLogRepository
                .findByIdAndStudentIdAndClassroomId(logId, student.getId(), classroom.getId())
                .orElseThrow(() -> new IllegalArgumentException("해당 관찰기록이 존재하지 않거나 권한이 없습니다."));

        log.update(req.getContent(), req.getObservationDate(), req.getCategory());
        return log;
    }

    @Transactional
    public void deleteObservation(Long teacherId, Long studentId, Long logId) {

        Classroom classroom = classroomRepository.findByIdAndTeacherId(studentRepository.findById(studentId).orElseThrow(() -> new IllegalArgumentException("학생 없음")).getClassroom().getId(), teacherId)
                        .orElseThrow(() -> new IllegalArgumentException("담당 반이 없거나 권한이 없습니다."));

        Student student = studentRepository.findByIdAndClassroomId(studentId, classroom.getId())
                .orElseThrow(() -> new IllegalArgumentException("해당 학생이 반에 존재하지 않습니다."));

        ObservationLog log = observationLogRepository
                .findByIdAndStudentIdAndClassroomId(logId, student.getId(), classroom.getId())
                .orElseThrow(() -> new IllegalArgumentException("해당 관찰기록이 존재하지 않거나 권한이 없습니다."));

        observationLogRepository.delete(log);
    }

}
