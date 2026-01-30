package com.ondo.ondoback.controller;

import com.ondo.ondoback.service.MeetingSummaryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 테스트용 컨틀롤러
 */
@Slf4j
@RestController
@RequestMapping("/test")
@RequiredArgsConstructor
public class TestController {

    private final MeetingSummaryService meetingSummaryService;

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

//    @GetMapping("/meeting/summary/{meetingId}")
//    public void meetingSummaryTest(@PathVariable Long meetingId) {
//        meetingSummaryService.summaryMeeting(meetingId);
//    }
}
