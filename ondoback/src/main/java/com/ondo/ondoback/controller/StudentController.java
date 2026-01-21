package com.ondo.ondoback.controller;

import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.dto.response.StudentInfoResponse;
import com.ondo.ondoback.repository.ClassroomRepository;
import com.ondo.ondoback.repository.FamilyRelationRepository;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/students")
@RequiredArgsConstructor
public class StudentController {

    private final MemberRepository memberRepository;
    private final StudentRepository studentRepository;
    private final ClassroomRepository classroomRepository;
    private final FamilyRelationRepository familyRelationRepository;

    @GetMapping("/me")
    public ResponseEntity<?> myInfo(Authentication authentication) {
        Long myId = 1L; // TODO auth

        Member member = memberRepository.findById(myId).orElse(null);
        if (member == null) {
            return ResponseEntity.status(404).body("유저 없음");
        }
        return ResponseEntity.ok(member);
    }

    @GetMapping("/{studentId}")
    public ResponseEntity<?> studentInfo(@PathVariable Long studentId,
                                         Authentication authentication) {
        Long myId = 1L; // TODO auth

        if (myId.equals(studentId)) {
            return myInfo(authentication);
        }

        Member target = memberRepository.findById(studentId).orElse(null);
        if (target == null) {
            return ResponseEntity.status(404).body("유저 없음");
        }

        List<Long> myChildIds = familyRelationRepository.findChildIdsByParentId(myId);
        if (myChildIds.contains(studentId)) {
            return ResponseEntity.ok(StudentInfoResponse.from(target));
        }

        List<Long> myTeacherClassIds = classroomRepository.findIdsByTeacherId(myId);
        if (myTeacherClassIds.isEmpty()) {
            return ResponseEntity.status(403).body("권한 없음");
        }

        Long studentClassId = studentRepository.findClassroomIdByMemberId(studentId).orElse(null);
        if (studentClassId == null) {
            return ResponseEntity.status(404).body("학생 소속 반 없음");
        }

        if (!myTeacherClassIds.contains(studentClassId)) {
            return ResponseEntity.status(403).body("권한 없음");
        }

        return ResponseEntity.ok(StudentInfoResponse.from(target));
    }
}
