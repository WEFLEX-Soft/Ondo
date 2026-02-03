package com.ondo.ondoback.selfIntro.service;

import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.selfIntro.domain.SelfIntroAnswer;
import com.ondo.ondoback.selfIntro.domain.SelfIntroQuestion;
import com.ondo.ondoback.selfIntro.dto.*;
import com.ondo.ondoback.selfIntro.repository.SelfIntroAnswerRepository;
import com.ondo.ondoback.selfIntro.repository.SelfIntroQuestionRepository;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class SelfIntroService {

    private final SelfIntroQuestionRepository questionRepository;
    private final SelfIntroAnswerRepository answerRepository;
    private final ClassroomRepository classroomRepository;
    private final StudentRepository studentRepository;

    // =========================
    // (선생님) 질문 조회
    // =========================
    @Transactional(readOnly = true)
    public List<String> getClassroomQuestions(Long classroomId, Long requesterId) {
        // TODO: requesterId가 해당 classroom의 teacher인지 검증(권한체크)

        return questionRepository
                .findByClassroom_IdAndActiveTrueOrderByOrderNoAsc(classroomId)
                .stream()
                .map(SelfIntroQuestion::getContent)
                .toList();
    }

    // =========================
    // (선생님) 질문 "추가(append)"  <- 너가 원한 PUT 동작
    // - 기존 날리지 않고, 뒤에 이어붙임
    // =========================
    public void appendClassroomQuestions(Long classroomId, Long requesterId,
                                         SelfIntroQuestionAppendRequest req) {
        // TODO: requesterId 권한체크

        Classroom classroom = classroomRepository.findById(classroomId)
                .orElseThrow();

        // 현재 마지막 orderNo 구하기
        Integer maxOrder = questionRepository.findMaxOrderNoByClassroomId(classroomId);
        int nextOrder = (maxOrder == null ? 1 : maxOrder + 1);

        for (String content : req.getQuestions()) {
            SelfIntroQuestion q = SelfIntroQuestion.of(classroom, content, nextOrder++);
            questionRepository.save(q);
        }
    }

    // =========================
    // (선생님) 질문 1개 생성
    // =========================
    public void addQuestion(Long classroomId, Long requesterId,
                            SelfIntroQuestionCreateRequest req) {

        Classroom classroom = classroomRepository.findById(classroomId)
                .orElseThrow();

        SelfIntroQuestion q = SelfIntroQuestion.of(classroom, req.getContent(), req.getOrderNo());
        questionRepository.save(q);
    }

    // =========================
    // (선생님) 질문 1개 수정
    // =========================
    public void updateQuestion(Long classroomId, Long questionId,
                               Long requesterId,
                               SelfIntroQuestionUpdateRequest req) {

        SelfIntroQuestion q = questionRepository.findById(questionId)
                .orElseThrow();

        // TODO: q.getClassroom().getId() == classroomId 검증 + 권한체크
        q.update(req.getContent(), req.getOrderNo());
    }

    // =========================
    // (선생님) 질문 1개 삭제(soft delete)
    // =========================
    public void deleteQuestion(Long classroomId, Long questionId,
                               Long requesterId) {

        SelfIntroQuestion q = questionRepository.findById(questionId)
                .orElseThrow();

        // TODO: classroomId 검증 + 권한체크
        q.deactivate();
    }

    // =========================
    // (선생님) 질문 순서 재정렬
    // =========================
    public void reorderQuestions(Long classroomId,
                                 Long requesterId,
                                 SelfIntroOrderRequest req) {

        List<SelfIntroQuestion> list =
                questionRepository.findByClassroom_IdAndActiveTrueOrderByOrderNoAsc(classroomId);

        Map<Long, SelfIntroQuestion> map = list.stream()
                .collect(Collectors.toMap(SelfIntroQuestion::getId, q -> q));

        int order = 1;
        for (Long id : req.getOrderedIds()) {
            SelfIntroQuestion q = map.get(id);
            if (q != null) {
                q.update(q.getContent(), order++);
            }
        }
    }

    // =========================
    // (선생님/학부모/학생) 학생 자기소개서 조회
    // - [{q,a}, ...] 형태로 반환
    // =========================
    @Transactional(readOnly = true)
    public List<StudentIntroQaResponse> getStudentIntroQa(Long studentId, Long requesterId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow();

        Long classroomId = student.getClassroom().getId();

        // 질문 목록
        List<SelfIntroQuestion> questions =
                questionRepository.findByClassroom_IdAndActiveTrueOrderByOrderNoAsc(classroomId);

        // 학생 답변 목록(질문id -> 답변)
        Map<Long, SelfIntroAnswer> answerMap = answerRepository
                .findByStudent_IdAndActiveTrue(studentId)
                .stream()
                .collect(Collectors.toMap(a -> a.getQuestion().getId(), a -> a));

        // 질문 기준으로 q,a 묶어서 반환
        List<StudentIntroQaResponse> res = new ArrayList<>();
        for (SelfIntroQuestion q : questions) {
            SelfIntroAnswer a = answerMap.get(q.getId());
            res.add(new StudentIntroQaResponse(
                    q.getContent(),
                    a == null ? "" : a.getAnswer()
            ));
        }
        return res;
    }

    // =========================
    // (선생님/학부모/학생) 학생 자기소개서 저장
    // - questionId 기준으로 upsert
    // =========================
    public void saveStudentIntro(Long studentId, Long requesterId, StudentIntroSaveRequest req) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow();

        Long classroomId = student.getClassroom().getId();

        // 현재 활성 질문들을 빠르게 체크(다른 반 질문 저장 방지)
        Set<Long> validQuestionIds = questionRepository
                .findByClassroom_IdAndActiveTrueOrderByOrderNoAsc(classroomId)
                .stream()
                .map(SelfIntroQuestion::getId)
                .collect(Collectors.toSet());

        // 기존 답변 map
        Map<Long, SelfIntroAnswer> existing = answerRepository
                .findByStudent_IdAndActiveTrue(studentId)
                .stream()
                .collect(Collectors.toMap(a -> a.getQuestion().getId(), a -> a));

        for (StudentIntroSaveRequest.AnswerItem item : req.getAnswers()) {
            Long questionId = item.getQuestionId();
            String answerText = item.getAnswer();

            if (!validQuestionIds.contains(questionId)) {
                // 다른 classroom 질문이면 저장 금지
                throw new IllegalArgumentException("invalid questionId: " + questionId);
            }

            SelfIntroAnswer exist = existing.get(questionId);
            if (exist != null) {
                exist.update(answerText);
                continue;
            }

            SelfIntroQuestion q = questionRepository.findById(questionId).orElseThrow();
            SelfIntroAnswer newAnswer = SelfIntroAnswer.of(student, q, answerText);
            answerRepository.save(newAnswer);
        }
    }
}
