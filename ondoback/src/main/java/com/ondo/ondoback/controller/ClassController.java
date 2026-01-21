package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.domain.Classroom;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.dto.request.CreateClassRequest;
import com.ondo.ondoback.dto.response.*;
import com.ondo.ondoback.repository.ClassroomRepository;
import com.ondo.ondoback.repository.FamilyRelationRepository;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.StudentRepository;
import com.ondo.ondoback.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ClassController {

    private final MemberRepository memberRepository;
    private final ClassroomRepository classroomRepository;
    private final StudentRepository studentRepository;
    private final FamilyRelationRepository familyRelationRepository;
    private final StudentService studentService;

    @GetMapping("/classrooms")
    public ResponseEntity<ApiResponse<MyClassroomsResponse>> getMyClassrooms(Authentication authentication) {
        Long myId = 1L; // TODO: auth에서 추출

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
        Set<Long> memberSet  = memberClassrooms.stream().map(Classroom::getId).collect(Collectors.toSet());
        Set<Long> parentSet  = parentClassrooms.stream().map(Classroom::getId).collect(Collectors.toSet());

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

        return ResponseEntity.ok(ApiResponse.ok(new MyClassroomsResponse(res)));
    }

    /**
     * 반 생성 (교사)
     */
    @PostMapping("/classrooms")
    public ResponseEntity<?> createClassRoom(@RequestBody @Valid CreateClassRequest dto,
                                             Authentication authentication) {
        log.info("req grade={}, year={}, name={}", dto.getGrade(), dto.getYear(), dto.getName());

        Long myId = 1L; // TODO: auth에서
        Member teacher = memberRepository.findById(myId).orElse(null);
        if (teacher == null) {
            return ResponseEntity.status(404).body("존재하지 않는 사용자");
        }

        Classroom classroom = Classroom.of(
                teacher,
                dto.getName(),
                dto.getYear(),
                dto.getGrade(),
                dto.getDescription()
        );
        Classroom saved = classroomRepository.save(classroom);
        return ResponseEntity.status(201).body(ClassroomResponse.from(saved));
    }


    @PostMapping("/classrooms/{classId}/students")
    public ResponseEntity<?> registStudentToClass(@PathVariable Long classId) {
        studentService.registerStudent(classId, 12L);
        return ResponseEntity.ok().build();
    }


    @GetMapping("/classrooms/{classId}/students")
    public ResponseEntity<?> getClassStudents(@PathVariable Long classId,
                                              Authentication authentication) {
        Long myId = 1L; // TODO auth

        // TODO 권한 체크(교사/학부모/학생 여부) 필요하면 여기 추가
        List<Long> studentMemberIds = studentRepository.findMemberIdsByClassroomId(classId);

        if (studentMemberIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        List<Member> students = memberRepository.findByIdIn(studentMemberIds);

        List<ClassStudentsResponse> response = students.stream()
                .map(ClassStudentsResponse::from)
                .toList();

        return ResponseEntity.ok(response);
    }
}
