package com.ondo.ondoback.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ondo.ondoback.domain.FamilyRelation;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.Student;
import com.ondo.ondoback.dto.request.FamilyRelationCreateRequest;
import com.ondo.ondoback.dto.response.ParentCandidateResponse;
import com.ondo.ondoback.repository.ClassroomRepository;
import com.ondo.ondoback.repository.FamilyRelationRepository;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.StudentRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FamilyRelationServiceImpl implements FamilyRelationService{

    private final StudentRepository studentRepository;
    private final MemberRepository memberRepository;
    private final FamilyRelationRepository familyRelationRepository;
    private final ClassroomRepository classroomRepository;

    private void assertTeacherOwnsClassroom(Long teacherId, Long classroomId) {
        if (!classroomRepository.existsByIdAndTeacherId(classroomId, teacherId)) {
            throw new IllegalArgumentException("해당 반에 대한 권한이 없습니다.");
        }
    }

    public List<ParentCandidateResponse> findParentCandidates(Long teacherId, Long classroomId, String studentName) {
        assertTeacherOwnsClassroom(teacherId, classroomId);

        Student student = studentRepository.findByClassroom_IdAndName(classroomId, studentName)
                .orElseThrow(() -> new IllegalArgumentException("해당 반에 이름이 일치하는 학생이 없습니다."));

        String parentUsername = student.getName() + "학생부모님";

        return memberRepository.findByUsername(parentUsername)
                .map(m -> List.of(ParentCandidateResponse.from(m)))
                .orElseGet(List::of);
    }

    @Transactional
    public void createFamilyRelation(Long teacherId, Long classroomId, FamilyRelationCreateRequest req) {
        assertTeacherOwnsClassroom(teacherId, classroomId);

        Student student = studentRepository.findByClassroom_IdAndMember_Id(classroomId, req.getStudentMemberId())
                .orElseThrow(() -> new IllegalArgumentException("해당 반 소속 학생이 아닙니다."));

        Member child = memberRepository.findById(req.getStudentMemberId())
                .orElseThrow(() -> new IllegalArgumentException("학생 Member를 찾을 수 없습니다."));

        Member parent = memberRepository.findById(req.getParentMemberId())
                .orElseThrow(() -> new IllegalArgumentException("부모 Member를 찾을 수 없습니다."));

        String expectedParentUsername = student.getName() + "학생부모님";
        if (!expectedParentUsername.equals(parent.getUsername())) {
            throw new IllegalArgumentException("부모 계정 username이 '" + expectedParentUsername + "' 와 일치하지 않습니다.");
        }

        if (familyRelationRepository.existsByChild_Id(child.getId())) {
            throw new IllegalStateException("이미 부모가 연결된 학생입니다.");
        }

        familyRelationRepository.save(FamilyRelation.of(child, parent));
    }

    @Override
    public List<Member> getChildrenByParentId(Long parentId) {

        return familyRelationRepository.findByParent_Id(parentId)
                .stream()
                .map(FamilyRelation::getChild) // 🔥 핵심
                .toList();
    }

}
