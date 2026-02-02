package com.ondo.ondoback.notice.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.notice.dto.request.NoticeRequest;
import com.ondo.ondoback.notice.dto.response.NoticeResponse;
import com.ondo.ondoback.notice.service.NoticeService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Notice", description = "알림장 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/notices")
public class NoticeController {

    private final NoticeService noticeService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<NoticeResponse> createNotice(
            @RequestBody NoticeRequest request,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        NoticeResponse data = noticeService.createNotice(user.getMemberId(), request);
        return ApiResponse.created(data);
    }

    @GetMapping("/{classroomId}")
    public ApiResponse<List<NoticeResponse>> getAllNotice(@PathVariable Long classroomId) {
        return ApiResponse.ok(noticeService.getAllNotices(classroomId));
    }

    @PutMapping("/{noticeId}")
    public ResponseEntity<Void> updateNotice(
            @PathVariable Long noticeId,
            @RequestBody NoticeRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Long teacherId = userDetails.getMemberId();
        noticeService.updateNotice(teacherId, noticeId, request);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{noticeId}")
    public ApiResponse<Void> deleteNotice(@PathVariable Long noticeId,
                                          @AuthenticationPrincipal CustomUserDetails userDetails

    ) {
        Long teacherId = userDetails.getMemberId();
        noticeService.deleteNotice(teacherId, noticeId);
        return ApiResponse.ok(null);
    }


    @GetMapping("/parent/{childId}")
    public ResponseEntity<List<NoticeResponse>> getRecentNotice(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long childId
    ) {

        return ResponseEntity.ok(noticeService.getRecentNotices(childId, userDetails));
    }
}
