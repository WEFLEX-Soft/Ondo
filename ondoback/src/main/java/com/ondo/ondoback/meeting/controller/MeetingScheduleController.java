package com.ondo.ondoback.meeting.controller;

import com.ondo.ondoback.meeting.dto.request.MeetingScheduleRequest;
import com.ondo.ondoback.meeting.dto.response.MeetingScheduleResponse;
import com.ondo.ondoback.member.service.MemberService;
import com.ondo.ondoback.meeting.service.MeetingScheduleService;
import com.ondo.ondoback.meeting.service.MeetingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/schedule")
public class MeetingScheduleController {


    private final MemberService memberService;
    private final MeetingService meetingService;
    private final MeetingScheduleService scheduleService;

    // 상담 일정 개별 추가
    @PostMapping
    public ResponseEntity<Void> createSchedule(@RequestBody MeetingScheduleRequest request) {
        scheduleService.createSchedule(request);
        return ResponseEntity.ok().build();
    }


    // 상담 일정 전체 조회
    @GetMapping
    public ResponseEntity<List<MeetingScheduleResponse>> getSchedules(
            @RequestParam(required = false) Long teacherId,
            @RequestParam(required = false) Long parentId // 둘 중 하나만 넣어서 전송
    ) {
        List<MeetingScheduleResponse> schedules = scheduleService.getSchedules(teacherId, parentId);

        return ResponseEntity.ok(schedules);
    }

    // 상담 일정 개별 수정
    @PutMapping("/{scheduleId}")
    public ResponseEntity<Void> updateSchedule(@PathVariable Long scheduleId, @RequestBody MeetingScheduleRequest request) {
        scheduleService.updateSchedule(scheduleId, request);
        return ResponseEntity.ok().build();
    }

    // 상담 일정 개별 삭제
    @DeleteMapping("/{scheduleId}")
    public ResponseEntity<Void> deleteSchedule(@PathVariable Long scheduleId) {
        scheduleService.deleteSchedule(scheduleId);
        return ResponseEntity.ok().build();
    }
}
