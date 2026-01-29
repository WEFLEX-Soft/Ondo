package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.Classroom;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.Student;
import com.ondo.ondoback.repository.*;
import io.livekit.server.AccessToken;
import io.livekit.server.RoomJoin;
import io.livekit.server.RoomName;
import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.common.util.S3Uploader;
import com.ondo.ondoback.domain.Meeting;
import com.ondo.ondoback.dto.response.MeetingResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class MeetingServiceImpl implements MeetingService {

    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;
    private final S3Uploader s3Uploader;

    private final StudentRepository studentRepo;
    private final ClassroomRepository classroomRepo;
    private final FamilyRelationRepository familyRelationRepo;

    @Value("${livekit.api.key}")
    private String LIVEKIT_API_KEY;

    @Value("${livekit.api.secret}")
    private String LIVEKIT_API_SECRET;

    @Override
    public long save(MultipartFile file, String memo, Long studentId, Long parentId, Long teacherId) {
        // 원본 파일명
        String originalName = file.getOriginalFilename();

        // 새 파일명 생성 (날짜_UUID.webm)
        String datePath = LocalDate.now()
                .format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        String newFileName = datePath + "_" + UUID.randomUUID() + ".webm";

        // S3 key 구성
        String s3Key = "records/teacher/" + newFileName;

        // S3에 파일 업로드
        s3Uploader.upload(file, s3Key);

        // DB에 메타데이터 저장
        Member student = memberRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("학생 미팅 없음"));

        Member parent = memberRepository.findById(parentId)
                .orElseThrow(() -> new IllegalArgumentException("부모 미팅 없음"));

        Member teacher = memberRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("교사 미팅 없음"));


        Meeting meeting = Meeting.create(memo, originalName, s3Key, student, parent, teacher);
        return meetingRepository.save(meeting).getId();
    }

    @Override
    public void saveParentRecording(Long meetingId, MultipartFile file) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new IllegalArgumentException("상담 기록이 존재하지 않습니다"));

        String originalName = file.getOriginalFilename();
        String datePath = LocalDate.now()
                .format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        String newFileName = datePath + "_" + UUID.randomUUID() + ".webm";
        String s3Key = "records/parent/" + newFileName;

        s3Uploader.upload(file, s3Key);
        meeting.updateParentFileInfo(s3Key, originalName);
        meetingRepository.save(meeting);
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<MeetingResponse> findById(Long id) {
        Meeting meeting = meetingRepository.findById(id).orElse(null);
        if (meeting == null) {
            return ApiResponse.fail("상담 기록이 존재하지 않습니다");
        }
        return ApiResponse.ok(MeetingResponse.from(meeting));
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<List<MeetingResponse>> findAll() {
        List<Meeting> meetings = meetingRepository.findAll();
        List<MeetingResponse> responses = meetings.stream()
                .map(MeetingResponse::from)
                .toList();
        return ApiResponse.ok(responses);
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<List<MeetingResponse>> findByStudentId(Long studentId) {
        List<Meeting> meetings = meetingRepository.findByStudentId(studentId);
        List<MeetingResponse> responses = meetings.stream()
                .map(MeetingResponse::from)
                .toList();
        return ApiResponse.ok(responses);
    }

    /*
        토큰 생성
     */
    @Override
    public String createToken(Long userId, String role, Long studentId, Long classroomId) {

        // 학생이 존재하는지 확인
        Student student = studentRepo.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 학생입니다."));

        // 권한 검증하기 : teacher, parent가 이 학생의 teacher/parent인지 확인
        if ("TEACHER".equals(role)) {
            validateTeacher(userId, student, classroomId);
        } else if ("PARENT".equals(role)) {
            validateParent(userId, student);
        } else {
            throw new SecurityException("허용되지 않은 역할입니다.");
        }

        // roomname, identity 만들기 : identity란?
        String roomName = "room_" + studentId; // room_9
        String identity = role.toLowerCase() + "_" + userId; // teacher_13, parent_16

        // LiveKit Access Token 생성
        AccessToken token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
        token.setIdentity(identity);
        token.setName(identity);

        token.addGrants(
                new RoomJoin(true),
                new RoomName(roomName)
        );

        return token.toJwt();
    }

    // ===== 권한 검증 : 교사 =====
    private void validateTeacher(Long userId, Student student, Long classroomId) {

        // 요청된 반에 학생이 속해있는지 검사
        Long studentClassroomId = student.getClassroom().getId();
        if (!studentClassroomId.equals(classroomId)) {
            throw new SecurityException("해당 반의 학생이 아닙니다.");
        }

        // 교사가 해당 반을 맡고 있는지 검사
        boolean isTeacher = false;
        List<Long> classList = classroomRepo.findIdsByTeacherId(userId);
        for(Long classId : classList) {
            if (classId.equals(classroomId)) isTeacher = true;
        }
        if (!isTeacher) {
            throw new SecurityException("해당 반의 담임교사가 아닙니다.");
        }
    }

    // ===== 권한 검증 : 학부모 =====
    private void validateParent(Long userId, Student student) {

        Long studentMemberId = student.getMember().getId();
        boolean isParent = false;

        List<Long> childList = familyRelationRepo.findChildIdsByParentId(userId);
        for (Long childId : childList) {
            if (childId.equals(studentMemberId)) {
                isParent = true;
                break;
            }
        }

        if (!isParent) throw new SecurityException("해당 학생의 보호자가 아닙니다.");
    }

    @Override
    public ApiResponse<Void> deleteById(Long id) {
        if (!meetingRepository.existsById(id)) {
            return ApiResponse.fail("상담 기록이 존재하지 않습니다");
        }
        meetingRepository.deleteById(id);
        return ApiResponse.ok(null);
    }

}