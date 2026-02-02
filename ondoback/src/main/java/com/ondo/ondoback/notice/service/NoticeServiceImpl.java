package com.ondo.ondoback.notice.service;

import com.ondo.ondoback._global.exception.ForbiddenException;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.familyRelation.repository.FamilyRelationRepository;
import com.ondo.ondoback.notice.domain.Notice;
import com.ondo.ondoback.notice.dto.request.NoticeRequest;
import com.ondo.ondoback.notice.dto.response.NoticeResponse;
import com.ondo.ondoback.notice.repository.NoticeRepository;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class NoticeServiceImpl implements NoticeService {

    private final NoticeRepository noticeRepository;
    private final ClassroomRepository classroomRepository;
    private final FamilyRelationRepository familyRelationRepository;
    private final StudentRepository studentRepository;

    @Override
    public NoticeResponse createNotice(Long teacherId, NoticeRequest request) {
        Long classroomId = request.getClassroomId();

        Classroom classroom = classroomRepository.findByIdAndTeacher_Id(classroomId, teacherId)
                .orElseThrow(() -> new NotFoundException("반을 찾을 수 없습니다."));

        Notice notice = Notice.of(
                request.getText(),
                request.getNoticeDate(),
                classroom
        );

        return NoticeResponse.from(noticeRepository.save(notice));
    }

    @Override
    @Transactional(readOnly = true)
    public List<NoticeResponse> getAllNotices(Long classroomId) {
        return noticeRepository.findAllByClassroom_IdOrderByNoticeDateDesc(classroomId)
                .stream()
                .map(NoticeResponse::from)
                .toList();
    }

    @Override
    public NoticeResponse updateNotice(Long teacherId, Long noticeId, NoticeRequest request) {
        Long classroomId = request.getClassroomId();

        classroomRepository.findByIdAndTeacher_Id(classroomId, teacherId)
                .orElseThrow(() -> new NotFoundException("반을 찾을 수 없습니다."));

        Notice notice = noticeRepository.findById(noticeId)
                .orElseThrow(() -> new NotFoundException("알림장 없음"));

        notice.update(request.getText(), request.getNoticeDate());

        return NoticeResponse.from(notice);
    }

    @Override
    public void deleteNotice(Long teacherId, Long noticeId) {

        Notice notice = noticeRepository.findById(noticeId)
                .orElseThrow(() -> new NotFoundException("알림장 없음"));

        Classroom classroom = notice.getClassroom();
        if (!teacherId.equals(classroom.getTeacher().getId()))
            throw new ForbiddenException("알림장 삭제 권한 없음");

        noticeRepository.deleteById(noticeId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<NoticeResponse> getRecentNotices(Long childId, CustomUserDetails userDetails) {
        Long parentId = userDetails.getMemberId();

        if (!familyRelationRepository.existsByChild_IdAndParent_Id(childId, parentId))
            throw new ForbiddenException("부모 아님.");

        Student student = studentRepository.findByMemberIdDesc(childId)
                .orElseThrow(() -> new NotFoundException("반을 찾을 수 없습니다."));

        Classroom classroom = student.getClassroom();


        return noticeRepository.findTop5ByClassroom_IdOrderByNoticeDateDesc(classroom.getId())
                .stream()
                .map(NoticeResponse::from)
                .toList();
    }
}
