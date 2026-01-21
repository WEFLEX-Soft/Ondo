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

    /**
     * 학생 상세 조회
     * - 교사: 내가 teacher인 반과 학생 반이 같으면 OK
     * - 학부모: 내가 parent이고 studentId가 내 child이면 OK
     * - 그 외: 403
     */
    @GetMapping("/{studentId}")
    public ResponseEntity<?> studentInfo(@PathVariable Long studentId,
                                         Authentication authentication) {
        Long myId = 1L; // TODO auth

        if (myId.equals(studentId)) {
            return myInfo(authentication);
        }

        // 조회 대상 학생 존재 확인 (Member)
        Member target = memberRepository.findById(studentId).orElse(null);
        if (target == null) {
            return ResponseEntity.status(404).body("유저 없음");
        }

        // 1) 학부모 권한 체크: 내가 parent이고, studentId가 내 child인지
        List<Long> myChildIds = familyRelationRepository.findChildIdsByParentId(myId);
        if (myChildIds.contains(studentId)) {
            return ResponseEntity.ok(StudentInfoResponse.from(target));
        }

        // 2) 교사 권한 체크: 내가 teacher인 반과 학생 반이 같은지
        //    (담임이 여러 반이면 "teacher 반 목록"으로 검사하는게 더 안전)
        List<Long> myTeacherClassIds = classroomRepository.findIdsByTeacherId(myId);
        if (myTeacherClassIds.isEmpty()) {
            return ResponseEntity.status(403).body("권한 없음");
        }

        Long studentClassId = studentRepository.findClassroomIdByMemberId(studentId).orElse(null);
        if (studentClassId == null) {
            // 학생 테이블에 아직 매핑 안 됐으면 학생으로 취급 못함
            return ResponseEntity.status(404).body("학생 소속 반 없음");
        }

        if (!myTeacherClassIds.contains(studentClassId)) {
            return ResponseEntity.status(403).body("권한 없음");
        }

        return ResponseEntity.ok(StudentInfoResponse.from(target));
    }
}
