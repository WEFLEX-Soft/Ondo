package com.ondo.ondoback.selfIntro.service;

import com.ondo.ondoback.familyRelation.repository.FamilyRelationRepository;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SelfIntroAuthService {

    private final StudentRepository studentRepository;
    private final FamilyRelationRepository familyRelationRepository;

    /**
     * 학생 자기소개서 조회/수정 권한 검증
     *
     * 허용:
     * 1) 담임교사
     * 2) 해당 학생의 학부모(FamilyRelation)
     * 3) 학생 본인(선택)
     */
    public void validateAccessToStudent(Long studentId, Long requesterMemberId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("student not found: " + studentId));

        // 1) 담임교사
        boolean isTeacher = student.getClassroom() != null
                && student.getClassroom().getTeacher() != null
                && student.getClassroom().getTeacher().getId().equals(requesterMemberId);
        if (isTeacher) return;

        // 2) 학생 본인(학생 계정 = student.getMember())
        boolean isSelf = student.getMember() != null
                && student.getMember().getId().equals(requesterMemberId);
        if (isSelf) return;

        // 3) 학부모: family_relation(child_id = 학생 member_id, parent_id = requester)
        boolean isParent = student.getMember() != null
                && familyRelationRepository.findByChildIdAndParentId(student.getMember().getId(), requesterMemberId).isPresent();
        if (isParent) return;

        throw new AccessDeniedException("no permission");
    }

    /**
     * 반 질문 설정 권한 (담임만 가능)
     */
    public void validateTeacherOfClassroom(Long classroomTeacherId, Long requesterMemberId) {
        if (!classroomTeacherId.equals(requesterMemberId)) {
            throw new AccessDeniedException("only classroom teacher can modify questions");
        }
    }
}
