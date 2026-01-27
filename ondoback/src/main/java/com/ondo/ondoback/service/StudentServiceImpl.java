package com.ondo.ondoback.service;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.domain.Classroom;
import com.ondo.ondoback.domain.Diary;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.Student;
import com.ondo.ondoback.dto.request.DiaryCreateRequest;
import com.ondo.ondoback.dto.response.DiariesResponse;
import com.ondo.ondoback.dto.response.DiaryResponse;
import com.ondo.ondoback.dto.response.StudentDetailResponse;
import com.ondo.ondoback.dto.response.StudentInfoResponse;
import com.ondo.ondoback.repository.ClassroomRepository;
import com.ondo.ondoback.repository.DiaryRepository;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class StudentServiceImpl implements StudentService{

    private final MemberRepository memberRepository;
    private final StudentRepository studentRepository;
    private final ClassroomRepository classroomRepository;
    private final DiaryRepository diaryRepository;

    @Override
    public void registerStudent(Long classId, Long memberId) {
        Member member = memberRepository.findById(memberId).orElseThrow(() -> new IllegalArgumentException("존재하지 않는 학생입니다."));
        Classroom classroom = classroomRepository.findById(classId).orElseThrow(()->new IllegalArgumentException("존재하지 않는 반입니다."));
        String sId = memberId.toString();
        Student cm = Student.of(classroom,member,member.getUsername(), Integer.valueOf(sId));

        studentRepository.save(cm);
    }

    @Override
    public ApiResponse<StudentInfoResponse> myInfo(Long classroomId, Long myId) {
        Member member = memberRepository.findById(myId).orElse(null);
        if (member == null) return ApiResponse.fail("유저 없음");

        Student student = studentRepository.findByIdAndClassroomId(myId, classroomId).orElse(null);
        if (student == null) return ApiResponse.fail("해당 반 소속 학생이 아닙니다");

        return ApiResponse.ok(StudentInfoResponse.from(member, student));
    }

    @Override
    public ApiResponse<DiariesResponse> myDiaries(Long classroomId, Long myId) {
        Student target = studentRepository.findStudent(myId,classroomId).orElse(null);
        if (target == null) return ApiResponse.fail("유저 없음");

        Student student = studentRepository.findStudent(myId, classroomId).orElse(null);
        if (student == null) return ApiResponse.fail("해당 반 소속 학생이 아닙니다");

        List<Diary> diaries = diaryRepository.findDiariesByStudentId(target.getId());
        return ApiResponse.ok(DiariesResponse.from(target, diaries));
    }

    @Override
    @Transactional
    public ApiResponse<DiaryResponse> writeDiary(Long classroomId, Long myId, DiaryCreateRequest req) {
        Classroom classroom = classroomRepository.findById(classroomId).orElse(null);
        if (classroom == null) return ApiResponse.fail("반이 존재하지 않습니다");

        Student me = studentRepository.findStudent(myId, classroomId).orElse(null);
        if (me == null) return ApiResponse.fail("해당 반 소속 학생이 아닙니다");

        Diary diary = Diary.of(me, classroom, req.getContent(), req.getWrittenDate(), req.getMood());
        Diary saved = diaryRepository.save(diary);

        return ApiResponse.ok(DiaryResponse.from(saved));
    }

    @Override
    @Transactional
    public StudentDetailResponse getStudentDetail(Long classroomId, Long studentId, Long myId) {
        Student student = studentRepository.findByIdAndClassroomIdFetchMember(studentId, classroomId)
                .orElseThrow(() -> new IllegalArgumentException("해당 반에 학생이 존재하지 않습니다."));

        return StudentDetailResponse.from(student);
    }


}
