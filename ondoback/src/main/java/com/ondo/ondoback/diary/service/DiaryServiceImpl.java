package com.ondo.ondoback.diary.service;

import com.ondo.ondoback._global.exception.BadRequestException;
import com.ondo.ondoback._global.exception.ForbiddenException;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.diary.domain.Diary;
import com.ondo.ondoback.diary.dto.request.CreateDiaryRequest;
import com.ondo.ondoback.diary.dto.response.DiaryResponse;
import com.ondo.ondoback.diary.repository.DiaryRepository;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.dto.response.StudentResponse;
import com.ondo.ondoback.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

@Service
@Transactional
@RequiredArgsConstructor
public class DiaryServiceImpl implements DiaryService {

    private final StudentRepository studentRepository;
    private final ClassroomRepository classroomRepository;
    private final DiaryRepository diaryRepository;
    private final AiEmotionService aiEmotionService;


    @Override
    public List<DiaryResponse> myDiaries(Long classroomId, Long myId) {
        Student student = studentRepository.findStudent(myId, classroomId).orElse(null);
        if (student == null) throw new ForbiddenException("해당 반의 학생이 아닙니다.");

        return diaryRepository.findDiariesByStudentId(student.getId()).stream()
                .map(DiaryResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public DiaryResponse writeDiary(Long classroomId, Long myId, CreateDiaryRequest req) {
        Classroom classroom = classroomRepository.findById(classroomId).orElse(null);
        if (classroom == null) throw new BadRequestException("반을 찾을 수 없습니다.");

        Student me = studentRepository.findStudent(myId, classroomId).orElse(null);
        if (me == null) throw new ForbiddenException("해당 반의 학생이 아닙니다.");

        Diary diary = Diary.of(me, classroom, req.getContent(), req.getWrittenDate(), req.getMood());
        Diary saved = diaryRepository.save(diary);

        // AI 감정분석 비동기 호출
        aiEmotionService.analyzeDiaryEmotion(saved, me.getId());

        return DiaryResponse.from(saved);
    }


    @Override
    public List<DiaryResponse> getStudentDiaries(Long teacherId, Long studentId) {
        Student target = studentRepository.findById(studentId).orElse(null);
        if (target == null) throw new NotFoundException("학생 없음.");

        classroomRepository.findById(target.getClassroom().getId())
                .filter(c -> Objects.equals(c.getTeacher().getId(), teacherId))
                .orElseThrow(() -> new ForbiddenException("권한 없음"));

        return diaryRepository.findDiariesByStudentId(target.getId()).stream()
                .map(DiaryResponse::from)
                .toList();
    }

    // 다이어리 작성하지 않은 학생들 반환
    @Override
    public List<StudentResponse> notWroteDiary(Long classroomId, Long teacherId) {
        // teacher가 이 classroom 담당인지
        classroomRepository.existsByIdAndTeacher_Id(classroomId, teacherId);

        LocalDate today = LocalDate.now();
        return diaryRepository.findStudentsNotWroteDiary(classroomId, today);

    }
}
