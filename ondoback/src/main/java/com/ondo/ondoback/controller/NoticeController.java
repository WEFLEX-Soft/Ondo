package com.ondo.ondoback.controller;

import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.dto.request.NoticeRequest;
import com.ondo.ondoback.dto.response.NoticeResponse;
import com.ondo.ondoback.service.NoticeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/notices")
public class NoticeController {

    private final NoticeService noticeService;

    // 교사
    @PostMapping("/teacher")
    public ResponseEntity<Void> create(
            @RequestBody NoticeRequest request,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        noticeService.createNotice(user.getMemberId(), request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/teacher")
    public ResponseEntity<List<NoticeResponse>> getAll() {
        return ResponseEntity.ok(noticeService.getAllNotices());
    }

    @PutMapping("/teacher/{noticeId}")
    public ResponseEntity<Void> update(
            @PathVariable Long noticeId,
            @RequestBody NoticeRequest request
    ) {
        noticeService.updateNotice(noticeId, request);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/teacher/{noticeId}")
    public ResponseEntity<Void> delete(@PathVariable Long noticeId) {
        noticeService.deleteNotice(noticeId);
        return ResponseEntity.ok().build();
    }


    // 학부모 조회
    @GetMapping("/parent")
    public ResponseEntity<List<NoticeResponse>> getRecent() {
        return ResponseEntity.ok(noticeService.getRecentNotices());
    }
}
