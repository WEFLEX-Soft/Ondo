package com.ondo.ondoback.controller;

import com.ondo.ondoback.domain.Meeting;
import com.ondo.ondoback.domain.MeetingContent;
import com.ondo.ondoback.domain.MeetingUtterance;
import com.ondo.ondoback.repository.MeetingContentRepository;
import com.ondo.ondoback.repository.MeetingRepository;
import com.ondo.ondoback.repository.MeetingUtteranceRepository;
import com.ondo.ondoback.service.MeetingSummaryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 테스트용 컨틀롤러
 */
@Slf4j
@RestController
@RequestMapping("/test")
@RequiredArgsConstructor
public class TestController {

    private final MeetingSummaryService meetingSummaryService;
    private final MeetingContentRepository meetingContentRepository;
    private final MeetingRepository meetingRepo;
    private final MeetingUtteranceRepository utteranceRepo;

    @GetMapping("/auth")
    public String test() {
        return "test controller";
    }

    @GetMapping()
    public String main() {
        String name = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("name : {}", name);
        return "main controller";
    }

    @GetMapping("/test/meeting/summary/{meetingId}")
    public void meetingSummaryTest(@PathVariable Long meetingId) {
        Meeting meeting = meetingRepo.findById(meetingId)
                .orElseThrow(() -> new IllegalArgumentException("미팅이 존재하지 않습니다"));

        MeetingContent content = MeetingContent.empty(meeting);
        meetingContentRepository.save(content);

        List<MeetingUtterance> utterances = utteranceRepo
                .findByMeetingIdOrderByAbsoluteStartAsc(meetingId);
        meetingSummaryService.summaryMeeting(meetingId, utterances);
    }
}
