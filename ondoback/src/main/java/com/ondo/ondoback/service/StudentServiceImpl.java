package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.Classroom;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.Student;
import com.ondo.ondoback.repository.ClassroomRepository;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class StudentServiceImpl implements StudentService{

    private final MemberRepository memberRepository;
    private final ClassroomRepository classroomRepository;
    private final StudentRepository studentRepository;

    @Override
    public void registerStudent(Long classId, Long memberId) {
        Member member = memberRepository.findById(memberId).orElseThrow(() -> new IllegalArgumentException("존재하지 않는 학생입니다."));
        Classroom classroom = classroomRepository.findById(classId).orElseThrow(()->new IllegalArgumentException("존재하지 않는 반입니다."));

        Student cm = Student.of(classroom,member,member.getUsername(),2026);

        studentRepository.save(cm);
    }
}
