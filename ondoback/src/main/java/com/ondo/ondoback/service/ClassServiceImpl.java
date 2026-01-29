package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.Classroom;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.dto.request.CreateClassRequest;
import com.ondo.ondoback.dto.response.*;
import com.ondo.ondoback.repository.ClassroomRepository;
import com.ondo.ondoback.repository.FamilyRelationRepository;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ClassServiceImpl implements ClassService {

    private final MemberRepository memberRepository;
    private final ClassroomRepository classroomRepository;
    private final StudentRepository studentRepository;
    private final FamilyRelationRepository familyRelationRepository;

    @Override
    public MyClassroomsResponse getMyClassrooms(Long myId, String role) {

        List<Classroom> teacherClassrooms = classroomRepository.findByTeacher_Id(myId);

        List<Classroom> memberClassrooms = studentRepository.findClassroomsByMemberId(myId);

        List<Long> childIds = familyRelationRepository.findChildIdsByParentId(myId);
        List<Classroom> parentClassrooms = childIds.isEmpty()
                ? List.of()
                : studentRepository.findClassroomsByMemberIds(childIds);

        Map<Long, Classroom> merged = new LinkedHashMap<>();
        for (Classroom c : teacherClassrooms) merged.put(c.getId(), c);
        for (Classroom c : memberClassrooms) merged.put(c.getId(), c);
        for (Classroom c : parentClassrooms) merged.put(c.getId(), c);

        List<Classroom> classrooms = new ArrayList<>(merged.values());

        Set<Long> teacherSet = teacherClassrooms.stream().map(Classroom::getId).collect(Collectors.toSet());
        Set<Long> memberSet = memberClassrooms.stream().map(Classroom::getId).collect(Collectors.toSet());
        Set<Long> parentSet = parentClassrooms.stream().map(Classroom::getId).collect(Collectors.toSet());

        List<ClassroomSummaryResponse> res = classrooms.stream()
                .map(c -> {
                    String myRole;
                    if (teacherSet.contains(c.getId())) myRole = "TEACHER";
                    else if (parentSet.contains(c.getId())) myRole = "PARENT";
                    else if (memberSet.contains(c.getId())) myRole = "STUDENT";
                    else myRole = "UNKNOWN";

                    TeacherResponse teacher = new TeacherResponse(
                            c.getTeacher().getId(),
                            c.getTeacher().getUsername()
                    );

                    return new ClassroomSummaryResponse(
                            c.getId(),
                            c.getName(),
                            c.getYear(),
                            c.getDescription(),
                            teacher,
                            myRole
                    );
                })
                .toList();

        return new MyClassroomsResponse(res, role);
    }

    @Override
    @Transactional
    public ClassroomResponse createClassroom(Long teacherId, CreateClassRequest dto) {
        Member teacher = memberRepository.findById(teacherId)
                .orElseThrow(() -> new NoSuchElementException("존재하지 않는 사용자"));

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
    public List<ClassStudentsResponse> getClassStudents(Long myId, Long classId) {
        // TODO: 여기서 권한 체크 필요하면 추가(교사/학부모/학생)

        List<Long> studentMemberIds = studentRepository.findMemberIdsByClassroomId(classId);
        if (studentMemberIds.isEmpty()) return List.of();

        List<Member> students = memberRepository.findByIdIn(studentMemberIds);

        return students.stream()
                .map(ClassStudentsResponse::from)
                .toList();
    }
}
