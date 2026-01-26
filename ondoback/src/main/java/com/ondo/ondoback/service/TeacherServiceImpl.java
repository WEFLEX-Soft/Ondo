package com.ondo.ondoback.service;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.domain.*;
import com.ondo.ondoback.dto.request.ObservationLogCreateRequest;
import com.ondo.ondoback.dto.request.ObservationLogUpdateRequest;
import com.ondo.ondoback.dto.request.StudentUpdateRequest;
import com.ondo.ondoback.dto.response.*;
import com.ondo.ondoback.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class TeacherServiceImpl implements TeacherService {
    private final MemberRepository memberRepository;
    private final StudentRepository studentRepository;
    private final ClassroomRepository classroomRepository;
    private final ObservationLogRepository observationLogRepository;
    private final DiaryRepository diaryRepository;

    private final ObservationLogService observationLogService;

    @Override
    public ApiResponse<ObservationLogsResponse> getStudentObservationLogs(Long teacherId, Long studentId) {
        Student target = studentRepository.findById(studentId).orElse(null);
        if (target == null) return ApiResponse.fail("유저 없음");

        ApiResponse<Void> auth = validateTeacherCanAccessStudent(teacherId, studentId);
        if (!auth.isSuccess()) return ApiResponse.fail(auth.getMessage());

        List<ObservationLog> logs = observationLogRepository.findLogsByStudentId(studentId);
        return ApiResponse.ok(ObservationLogsResponse.from(target, logs));
    }

    @Override
    @Transactional
    public ObservationLogResponse writeStudentObservationLog(Long teacherId, Long studentId, ObservationLogCreateRequest req) {
        // ObservationLogService 내부에서도 권한 체크를 하게 만들어야됨
        ObservationLog saved = observationLogService.writeObservation(teacherId, studentId, req);
        return ObservationLogResponse.from(saved);
    }

    @Override
    public ApiResponse<DiariesResponse> getStudentDiaries(Long teacherId, Long studentId) {
        Student target = studentRepository.findById(studentId).orElse(null);
        if (target == null) return ApiResponse.fail("유저 없음");

        ApiResponse<Void> auth = validateTeacherCanAccessStudent(teacherId, studentId);
        if (!auth.isSuccess()) return ApiResponse.fail(auth.getMessage());

        List<Diary> diaries = diaryRepository.findDiariesByStudentId(studentId);
        return ApiResponse.ok(DiariesResponse.from(target, diaries));
    }

    @Override
    public ApiResponse<List<StudentSummaryResponse>> getStudentsInClass(Long teacherId, Long classroomId) {
        ApiResponse<Void> auth = validateTeacherInClass(teacherId, classroomId);
        if (!auth.isSuccess()) return ApiResponse.fail(auth.getMessage());

        List<StudentSummaryResponse> res = studentRepository.findByClassroomIdWithMember(classroomId)
                .stream()
                .map(StudentSummaryResponse::from)
                .toList();

        return ApiResponse.ok(res);
    }

    /**
     * 교사가 해당 학생을 볼 수 있는지 (교사 담당 반 목록에 학생 반이 포함되는지)
     */
    private ApiResponse<Void> validateTeacherCanAccessStudent(Long teacherId, Long studentId) {
        List<Long> myTeacherClassIds = classroomRepository.findIdsByTeacherId(teacherId);
        if (myTeacherClassIds.isEmpty()) return ApiResponse.fail("권한 없음");

        Long studentClassId = studentRepository.findClassroomIdByStudnetId(studentId).orElse(null);
        if (studentClassId == null) return ApiResponse.fail("학생 소속 반 없음");

        if (!myTeacherClassIds.contains(studentClassId)) return ApiResponse.fail("권한 없음");
        return ApiResponse.ok(null);
    }

    /**
     * 교사가 특정 반을 담당하는지
     */
    private ApiResponse<Void> validateTeacherInClass(Long teacherId, Long classroomId) {
        List<Long> myTeacherClassIds = classroomRepository.findIdsByTeacherId(teacherId);
        if (myTeacherClassIds.isEmpty()) return ApiResponse.fail("권한 없음");
        if (!myTeacherClassIds.contains(classroomId)) return ApiResponse.fail("권한 없음");
        return ApiResponse.ok(null);
    }

    @Override
    @Transactional
    public ObservationLogResponse updateStudentObservationLog(Long teacherId, Long studentId, Long logId, ObservationLogUpdateRequest req) {
        ObservationLog updated = observationLogService.updateObservation(teacherId, studentId, logId, req);
        return ObservationLogResponse.from(updated);
    }

    @Override
    @Transactional
    public void deleteStudentObservationLog(Long teacherId, Long studentId, Long logId) {
        observationLogService.deleteObservation(teacherId, studentId, logId);
    }

    @Override
    public StudentDetailResponse getStudentDetailAsTeacher(Long teacherId, Long classroomId, Long studentId) {

        classroomRepository.findByIdAndTeacherId(classroomId, teacherId)
                .orElseThrow(() -> new IllegalArgumentException("담당 반이 없거나 권한이 없습니다."));

        Student student = studentRepository.findByIdAndClassroomIdFetchMember(studentId, classroomId)
                .orElseThrow(() -> new IllegalArgumentException("해당 학생이 반에 존재하지 않습니다."));

        return StudentDetailResponse.from(student);
    }

    @Override
    @Transactional
    public StudentDetailResponse updateStudentAsTeacher(Long teacherId, Long classroomId, Long studentId, StudentUpdateRequest req) {

        if (!classroomRepository.existsByIdAndTeacherId(classroomId, teacherId)) {
            throw new IllegalArgumentException("담당 반이 없거나 권한이 없습니다.");
        }

        Student student = studentRepository.findByIdAndClassroomId(studentId, classroomId)
                .orElseThrow(() -> new IllegalArgumentException("해당 학생이 반에 존재하지 않습니다."));

        if (req.getName() != null) student.setName(req.getName());
        if (req.getStudentNumber() != null) student.setStudentNumber(req.getStudentNumber());
        if (req.getBirthDate() != null) student.setBirthDate(req.getBirthDate());
        if (req.getGender() != null) student.setGender(req.getGender());
        if (req.getMemo() != null) student.setMemo(req.getMemo());

        Student reloaded = studentRepository.findByIdAndClassroomIdFetchMember(studentId, classroomId)
                .orElseThrow(() -> new IllegalStateException("학생 조회 실패"));

        return StudentDetailResponse.from(reloaded);
    }

    @Override
    @Transactional
    public void deleteStudentAsTeacher(Long teacherId, Long classroomId, Long studentId) {

        if (!classroomRepository.existsByIdAndTeacherId(classroomId, teacherId)) {
            throw new IllegalArgumentException("담당 반이 없거나 권한이 없습니다.");
        }

        Student student = studentRepository.findByIdAndClassroomId(studentId, classroomId)
                .orElseThrow(() -> new IllegalArgumentException("해당 학생이 반에 존재하지 않습니다."));

        studentRepository.delete(student);
    }
}
