package com.ondo.ondoback.dashboard.service;

import com.ondo.ondoback._global.exception.ForbiddenException;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.dashboard.dto.response.ParentDashboardResponse;
import com.ondo.ondoback.dashboard.dto.response.StudentDashboardResponse;
import com.ondo.ondoback.dashboard.dto.response.TeacherDashboardResponse;
import com.ondo.ondoback.familyRelation.repository.FamilyRelationRepository;
import com.ondo.ondoback.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final ClassroomRepository classroomRepository;
    private final StudentRepository studentRepository;
    private final FamilyRelationRepository familyRelationRepository;

    @Override
    public TeacherDashboardResponse getTeacherMain(Long myId) {
        return classroomRepository.findByTeacherIdFetchTeacherDesc(myId)
                .map(TeacherDashboardResponse::from)
                .orElseThrow(() -> new NotFoundException("반을 찾을 수 없습니다"));
    }

    @Override
    public StudentDashboardResponse getStudentMain(Long myId) {
        return studentRepository.findByMemberIdDesc(myId)
                .map(StudentDashboardResponse::from)
                .orElseThrow(() -> new NotFoundException("반을 찾을 수 없습니다."));
    }

    @Override
    public ParentDashboardResponse getParentMain(Long myId, Long childId) {
        if (!familyRelationRepository.existsByChild_IdAndParent_Id(childId, myId))
            throw new ForbiddenException("가족이 아닙니다.");

        return studentRepository.findByMemberIdDesc(childId)
                .map(ParentDashboardResponse::from)
                .orElseThrow(() -> new NotFoundException("반을 찾을 수 없습니다."));
    }
}
