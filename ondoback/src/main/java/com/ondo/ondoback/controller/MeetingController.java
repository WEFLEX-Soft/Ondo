package com.ondo.ondoback.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.dto.request.MeetingLogCreateRequest;
import com.ondo.ondoback.dto.request.MeetingLogUpdateRequest;
import com.ondo.ondoback.dto.request.MeetingTokenRequest;
import com.ondo.ondoback.dto.response.MeetingLogResponse;
import com.ondo.ondoback.dto.response.MeetingResponse;
import com.ondo.ondoback.familyRelation.repository.FamilyRelationRepository;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.service.MeetingLogService;
import com.ondo.ondoback.service.MeetingService;
import com.ondo.ondoback.student.repository.StudentRepository;
import io.livekit.server.WebhookReceiver;
import livekit.LivekitWebhook.WebhookEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Optional;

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

    /**
     * 토큰 발급 : room이름, 참여자 이름 받아서 토큰 생성
     */
//	@PostMapping(value = "/api/token")
//	public ResponseEntity<Map<String, String>> createToken(@RequestBody Map<String, String> params) {
//		String roomName = params.get("roomName");
//		String participantName = params.get("participantName");
//
//		if (roomName == null || participantName == null) {
//			return ResponseEntity.badRequest().body(Map.of("errorMessage", "roomName and participantName are required"));
//		}
//
//		AccessToken token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
//		token.setName(participantName);
//		token.setIdentity(participantName);
//		token.addGrants(new RoomJoin(true), new RoomName(roomName));
//
//		return ResponseEntity.ok(Map.of("token", token.toJwt()));
//	}

	/*
		토큰 받기 수정
		authorization 헤더에서 userid, role 받아오고
		body에서 접근하려는 studentid 받아와서 토큰 발급
	 */
//	@PostMapping("/api/meeting/token")
//	public ResponseEntity<Map<String, String>> createToken(
//			@RequestBody Long studentId,
//			@RequestHeader("Authorization") String authorization
//	) {
//		// Access token 추출
//		String accessToken = authorization.replace("Bearer ", "");
//
//		// JWT 파싱 (디코딩만. 검증도 해야 하나?)
//		Claims claims = Jwts.parser()
//				.unsecured()
//				.build()
//				.parseUnsecuredClaims(accessToken)
//				.getPayload();
//
//		// 토큰에서 정보 추출해서 meeting token 생성
//		Long userId = Long.valueOf(claims.getSubject());
//		String role = claims.get("role", String.class);
//		String meetingToken = service.createToken(userId, role, studentId);
//
//		return ResponseEntity.ok(Map.of("token", meetingToken));
//	}

	/*
		토큰 생성 최종 수정
	 */
    @PostMapping("/api/v1/meeting/token")
    public ResponseEntity<Map<String, String>> createToken(
            @RequestBody MeetingTokenRequest req,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        String role = "DEFAULT";
        Long myId = user.getMemberId();
        if (classroomRepository.existsByYearAndTeacher_IdAndId(2026, myId, req.getClassroomId())) {
            role = "TEACHER";
        } else if (studentRepository.findByMemberIdAndClassroomId(myId, req.getClassroomId()).isPresent()) {
            role = "STUDENT";
        } else {
            List<Member> children = familyRelationRepository.findChildrenByParentId(myId);
            System.out.println("##### myId: " + myId + ", children size: " + children.size());
            for (Member c : children) {
                System.out.println("##### child id: " + c.getId());
                Optional<Long> classroomId = studentRepository.findClassroomIdByMemberId(c.getId());
                System.out.println("##### classroomId: " + classroomId + ", req classroomId: " + req.getClassroomId());
                if (classroomId.isPresent() && classroomId.get().equals(req.getClassroomId())) {
                    role = "PARENT";
                    break;
                }
            }
            System.out.println("##### final role: " + role);
        }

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
    @PostMapping("/api/meeting/save")
    public ResponseEntity<Long> saveMeeting(
            @RequestParam("file") MultipartFile file,
            @RequestParam("memo") String memo) {

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        long id = meetingService.save(file, memo);
        return ResponseEntity.ok(id);
    }


    /**
     * 학부모 녹음 파일 저장 (선생님 저장 후 meetingId로 호출)
     */
    @PostMapping("/api/meeting/{meetingId}/parent-recording")
    public ResponseEntity<Void> saveParentRecording(
            @PathVariable Long meetingId,
            @RequestParam("file") MultipartFile file) {

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        meetingService.saveParentRecording(meetingId, file);
        return ResponseEntity.ok().build();
    }

    /// ///////////// 상담일지 ////////////////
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

    // 상담일지 수정
    @DeleteMapping("api/meeting/log/{meetingId}")
    public ResponseEntity<Void> delete(@PathVariable Long meetingId) {
        logService.deleteLog(meetingId);
        return ResponseEntity.ok().build();
    }


    /**
     * 상담기록 삭제
     */
    @DeleteMapping("/api/meeting/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMeeting(@PathVariable Long id) {
        ApiResponse<Void> res = meetingService.deleteById(id);
        return ResponseEntity.ok(res);
    }
}
