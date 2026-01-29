package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.dto.request.CreateClassRequest;
import com.ondo.ondoback.dto.response.ClassStudentsResponse;
import com.ondo.ondoback.dto.response.ClassroomResponse;
import com.ondo.ondoback.dto.response.MemberSearchResponse;
import com.ondo.ondoback.dto.response.MyClassroomsResponse;
import com.ondo.ondoback.repository.ClassroomRepository;
import com.ondo.ondoback.repository.FamilyRelationRepository;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.StudentRepository;
import com.ondo.ondoback.service.ClassService;
import com.ondo.ondoback.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/classrooms")
@RequiredArgsConstructor
public class ClassController {

    private final ClassService classService;
    private final StudentService studentService;
    private final ClassroomRepository classroomRepository;
    private final StudentRepository studentRepository;
    private final FamilyRelationRepository familyRelationRepository;
    private final MemberRepository memberRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<MyClassroomsResponse>> getMyClassrooms(Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        String role = customUserDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .findFirst()
                .orElseGet(() -> "ROLE_USER");
        MyClassroomsResponse data = classService.getMyClassrooms(myId, role);
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PostMapping
    public ResponseEntity<?> createClassRoom(@RequestBody @Valid CreateClassRequest dto, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        ClassroomResponse data = classService.createClassroom(myId, dto);
        return ResponseEntity.status(201).body(data);
    }

    // 이거 TeacherController로 넘겨야됨
    @PostMapping("/{classroomId}/students")
    public ResponseEntity<ApiResponse<Long>> registStudentToClass(@PathVariable Long classroomId, @RequestBody Long memberId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        if (classroomRepository.existsByYearAndTeacher_IdAndId(2026, myId, classroomId)) {
            studentService.registerStudent(classroomId, memberId);
            return ResponseEntity.ok(ApiResponse.ok(memberId));
        } else {
            return ResponseEntity.status(401).body(ApiResponse.fail("fail"));
        }
    }

    // 이거도 TeacherController로 넘겨야됨
    @GetMapping("/{classroomId}/students")
    public ResponseEntity<?> getClassStudents(@PathVariable Long classroomId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        List<ClassStudentsResponse> data = classService.getClassStudents(myId, classroomId);
        return ResponseEntity.ok(data);
    }

    @GetMapping("/student")
    public ResponseEntity<?> getStudentsByName(@RequestParam("q") String name, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();

        if (name == null || name.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("name(q) is required");
        }

        List<Member> members = memberRepository.findByUsernameContainingIgnoreCase(name.trim());

        List<MemberSearchResponse> res = members.stream()
                .map(MemberSearchResponse::from)
                .toList();
        return ResponseEntity.ok(res);
    }

    @GetMapping("/{classroomId}/entry")
    public ResponseEntity<ApiResponse<String>> goEntry(@PathVariable Long classroomId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();

        String role = "DEFAULT";

        if (classroomRepository.existsByYearAndTeacher_IdAndId(2026, myId, classroomId)) {
            role = "TEACHER";
        } else if (!studentRepository.findByMemberIdAndClassroomId(myId, classroomId).isEmpty()) {
            role = "STUDENT";
        } else {
            List<Member> children = familyRelationRepository.findChildrenByParentId(myId);

            if (children != null && !children.isEmpty()) {
                List<Long> childMemberIds = children.stream()
                        .map(Member::getId)
                        .toList();

                boolean isParent = studentRepository.existsByClassroom_IdAndMember_IdIn(classroomId, childMemberIds);
                if (isParent) {
                    role = "PARENT";
                }
            } else role = "NULL";
        }

        return ResponseEntity.ok(ApiResponse.ok(role));
    }

    // 엑셀로 학생 일괄 등록하기
    @PostMapping(
            value = "/{classId}/students/excel",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE // swagger에서 file 인식
    )
    public ResponseEntity<?> registStudentToClassByExcel(@RequestParam MultipartFile file, @PathVariable Long classId) {
        studentService.uploadExcel(file, classId);
        return ResponseEntity.ok().build();
    }

}
