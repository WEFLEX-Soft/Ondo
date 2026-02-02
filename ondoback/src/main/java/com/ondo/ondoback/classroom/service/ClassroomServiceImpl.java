package com.ondo.ondoback.classroom.service;

import com.ondo.ondoback._global.exception.ForbiddenException;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.classroom.dto.request.CreateClassRequest;
import com.ondo.ondoback.classroom.dto.response.ClassroomResponse;
import com.ondo.ondoback.classroom.dto.response.SimpleStudentResponse;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.member.repository.MemberRepository;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ClassroomServiceImpl implements ClassroomService {

    private final MemberRepository memberRepository;
    private final ClassroomRepository classroomRepository;
    private final StudentRepository studentRepository;

    @Override
    public List<ClassroomResponse> getClassrooms(Long teacherId) {
        return classroomRepository.findAllByTeacher_Id(teacherId).stream()
                .map(ClassroomResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public ClassroomResponse createClassroom(Long teacherId, CreateClassRequest dto) {
        Member teacher = memberRepository.findById(teacherId)
                .orElseThrow(() -> new NotFoundException("멤버를 찾을 수 없습니다."));

        Classroom classroom = Classroom.of(
                teacher,
                dto.getName(),
                dto.getYear(),
                dto.getGrade(),
                dto.getDescription()
        );

        Classroom saved = classroomRepository.save(classroom);
        return ClassroomResponse.from(saved);
    }

    @Override
    public List<SimpleStudentResponse> getStudentsInTargetClassroom(Long teacherId, Long classroomId) {
        if (!classroomRepository.existsByIdAndTeacher_Id(classroomId, teacherId))
            throw new ForbiddenException("권한이 없습니다.");

        List<Student> students = studentRepository.findByClassroomIdWithMember(classroomId);
        if (students.isEmpty()) return List.of();

        return students.stream()
                .map(SimpleStudentResponse::from)
                .toList();
    }
}
