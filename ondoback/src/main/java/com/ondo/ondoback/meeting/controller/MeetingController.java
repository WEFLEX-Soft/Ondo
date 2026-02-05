package com.ondo.ondoback.meeting.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.meeting.dto.request.MeetingLogCreateRequest;
import com.ondo.ondoback.meeting.dto.request.MeetingLogUpdateRequest;
import com.ondo.ondoback.meeting.dto.request.MeetingTokenRequest;
import com.ondo.ondoback.meeting.dto.response.MeetingLogResponse;
import com.ondo.ondoback.meeting.dto.response.MeetingResponse;
import com.ondo.ondoback.familyRelation.repository.FamilyRelationRepository;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.meeting.service.MeetingContentService;
import com.ondo.ondoback.meeting.service.MeetingLogService;
import com.ondo.ondoback.meeting.service.MeetingService;
import com.ondo.ondoback.meeting.service.MeetingSummaryService;
import com.ondo.ondoback.meeting.service.MeetingTranscriptService;
import com.ondo.ondoback.student.repository.StudentRepository;
import io.livekit.server.WebhookReceiver;
import livekit.LivekitWebhook.WebhookEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@Slf4j
@CrossOrigin(origins = "*")
@RestController
@RequiredArgsConstructor
public class MeetingController {

    private final ClassroomRepository classroomRepository;
    private final StudentRepository studentRepository;
    private final FamilyRelationRepository familyRelationRepository;

    private final MeetingService meetingService;
    private final MeetingService service;
    private final MeetingLogService logService;
    private final MeetingTranscriptService transcriptService;
    private final MeetingContentService meetingContentService;
    private final MeetingSummaryService meetingSummaryService;

    @Value("${livekit.api.key}")
    private String LIVEKIT_API_KEY;

    @Value("${livekit.api.secret}")
    private String LIVEKIT_API_SECRET;

    /**
     * 상담기록 단건 조회
     */
    @GetMapping("/api/meeting/{id}")
    public ResponseEntity<ApiResponse<MeetingResponse>> findById(@PathVariable Long id) {
        ApiResponse<MeetingResponse> res = meetingService.findById(id);
        return ResponseEntity.ok(res);
    }

    /**
     * 상담기록 목록 조회 (전체 또는 학생별)
     */
    @GetMapping("/api/meeting")
    public ResponseEntity<ApiResponse<List<MeetingResponse>>> findAll(
            @RequestParam(required = false) Long studentId) {
        ApiResponse<List<MeetingResponse>> res;
        if (studentId != null) {
            res = meetingService.findByStudentId(studentId);
        } else {
            res = meetingService.findAll();
        }
        return ResponseEntity.ok(res);
    }

    /*
        토큰 생성 최종 수정
     */
    @PostMapping("/api/v1/meeting/token")
    public ResponseEntity<Map<String, String>> createToken(
            @RequestBody MeetingTokenRequest req,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        String role = user.getMemberRole().toString().substring(5);
        Long myId = user.getMemberId();

        String meetingToken = meetingService.createToken(
                myId,
//				user.getRole(), /// ///////문제점 (PARENT, TEACHER)
                role,
                req.getStudentId(),
                req.getClassroomId()
        );

        return ResponseEntity.ok(Map.of("token", meetingToken));
    }

    /**
     * 학부모: 자녀의 학생 정보 조회 (상담 입장용)
     */
    @GetMapping("/api/meeting/parent/child-info")
    public ResponseEntity<Map<String, Object>> getParentChildInfo(
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        Long myId = user.getMemberId();
        List<Member> children = familyRelationRepository.findChildrenByParentId(myId);
        if (children.isEmpty()) {
            return ResponseEntity.ok(Map.of("found", false));
        }
        // 첫 번째 자녀의 학생 정보 조회
        for (Member child : children) {
            var studentOpt = studentRepository.findClassroomIdByMemberId(child.getId());
            if (studentOpt.isPresent()) {
                // student 테이블에서 studentId(PK) 조회
                var students = studentRepository.findClassroomsByMemberId(child.getId());
                if (!students.isEmpty()) {
                    Long classroomId = students.get(0).getId();
                    // studentId는 student 테이블 PK
                    var studentList = studentRepository.findByClassroomIdWithMember(classroomId);
                    for (var s : studentList) {
                        if (s.getMember() != null && s.getMember().getId().equals(child.getId())) {
                            return ResponseEntity.ok(Map.of(
                                    "found", true,
                                    "studentId", s.getId(),
                                    "studentName", s.getName(),
                                    "classroomId", classroomId
                            ));
                        }
                    }
                }
            }
        }
        return ResponseEntity.ok(Map.of("found", false));
    }

    /**
     * 웹 훅 받기
     */
    @PostMapping(value = "/api/livekit/webhook", consumes = "application/webhook+json")
    public ResponseEntity<String> receiveWebhook(@RequestHeader("Authorization") String authHeader, @RequestBody String body) {
        WebhookReceiver webhookReceiver = new WebhookReceiver(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
        try {
            WebhookEvent event = webhookReceiver.receive(body, authHeader);
            System.out.println("LiveKit Webhook: " + event.toString());
        } catch (Exception e) {
            System.err.println("Error validating webhook event: " + e.getMessage());
        }
        return ResponseEntity.ok("ok");
    }

    /**
     * 녹음 파일, 메모 받아서 저장
     */
//	@PostMapping("/api/meeting/save")
//	public ResponseEntity<Long> saveMeeting(
//			@RequestParam("file") MultipartFile file,
//			@RequestParam("memo") String memo) {
//
//		if (file == null || file.isEmpty()) {
//			return ResponseEntity.badRequest().build();
//		}
//
//		long id = meetingService.save(file, memo);
//		return ResponseEntity.ok(id);
//	}


    //////////////// 상담일지 ////////////////
    // 상담일지 저장
    @PostMapping("api/meeting/log/{meetingId}")
    public ResponseEntity<Void> save(@PathVariable Long meetingId, @RequestBody MeetingLogCreateRequest req) {
        logService.saveLog(meetingId, req.getContent());
        return ResponseEntity.ok().build();
    }

    // 상담일지 조회
    @GetMapping("api/meeting/log/{meetingId}")
    public ResponseEntity<MeetingLogResponse> get(@PathVariable Long meetingId) {
        return ResponseEntity.ok(logService.getLog(meetingId));
    }

    // 상담일지 수정
    @PutMapping("api/meeting/log/{meetingId}")
    public ResponseEntity<Void> update(@PathVariable Long meetingId, @RequestBody MeetingLogUpdateRequest req) {
        logService.updateLog(meetingId, req.getContent());
        return ResponseEntity.ok().build();
    }

    // 상담일지 삭제
    @DeleteMapping("api/meeting/log/{meetingId}")
    public ResponseEntity<Void> delete(@PathVariable Long meetingId) {
        logService.deleteLog(meetingId);
        return ResponseEntity.ok().build();
    }

    // 상담일지 초안 생성 (LLM)
    @PostMapping("api/meeting/log/{meetingId}/generate-draft")
    public ResponseEntity<Map<String, String>> generateDraft(@PathVariable Long meetingId) {
        String draft = meetingSummaryService.generateLogDraft(meetingId);
        return ResponseEntity.ok(Map.of("draft", draft));
    }

    // AI 상담 포인트 추천 (관찰일지 + 이전상담 기반)
    @GetMapping("/api/meeting/consultation-points/{studentId}")
    public ResponseEntity<Map<String, Object>> getConsultationPoints(@PathVariable Long studentId) {
        List<String> points = meetingSummaryService.generateConsultationPoints(studentId);
        return ResponseEntity.ok(Map.of("points", points));
    }


    /**
     * 상담기록 삭제
     */
    @DeleteMapping("/api/meeting/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMeeting(@PathVariable Long id) {
        ApiResponse<Void> res = meetingService.deleteById(id);
        return ResponseEntity.ok(res);
    }

    //상담 종료 시 : 저장 + stt + ai요약 (STT/요약은 비동기)
    @PostMapping(
            value = "/api/meeting/end",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Long> endMeeting(
            @RequestParam("fullFile") MultipartFile fullFile,
            @RequestParam("memo") String memo,
            @RequestParam("studentId") Long studentId,

            @RequestParam("teacherFile") MultipartFile teacherFile,
            @RequestParam("teacherStartEpoch") Long teacherStartEpoch,
            @RequestParam("teacherId") Long teacherId,

            @RequestParam("parentFile") MultipartFile parentFile,
            @RequestParam("parentStartEpoch") Long parentStartEpoch,
            @RequestParam("parentId") Long parentId
    ) throws Exception {
        log.info("[END MEETING API CALLED]");
        log.info("teacherStartEpoch={}, parentStartEpoch={}, now={}",
                teacherStartEpoch, parentStartEpoch, System.currentTimeMillis());

        log.info("teacherFile={}, parentFile={}, fullFile={}",
                teacherFile != null ? teacherFile.getOriginalFilename() : "null",
                parentFile != null ? parentFile.getOriginalFilename() : "null",
                fullFile != null ? fullFile.getOriginalFilename() : "null");
        // 1. 전체 녹음 + 메모 저장 : meeting 생성
        if (fullFile == null || fullFile.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        Long meetingId = meetingService.save(fullFile, memo, studentId, parentId, teacherId);
        log.info("녹음 저장 완료 - meetingId: {}", meetingId);

        // 2. MultipartFile → byte[] 변환 (비동기 처리용)
        byte[] teacherBytes = (teacherFile != null && !teacherFile.isEmpty())
                ? teacherFile.getBytes() : null;
        byte[] parentBytes = (parentFile != null && !parentFile.isEmpty())
                ? parentFile.getBytes() : null;

        // 3. STT + AI 요약 비동기 처리 (백그라운드)
        transcriptService.processAudioAsync(
                meetingId,
                teacherBytes,
                teacherFile != null ? teacherFile.getOriginalFilename() : "teacher.webm",
                teacherStartEpoch,
                teacherId,
                parentBytes,
                parentFile != null ? parentFile.getOriginalFilename() : "parent.webm",
                parentStartEpoch,
                parentId
        );

        // 4. 즉시 응답 (STT/요약은 백그라운드에서 처리)
        return ResponseEntity.accepted().body(meetingId);
    }
}
