package com.ondo.ondoback.selfIntro.controller;

import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.selfIntro.dto.*;
import com.ondo.ondoback.selfIntro.service.SelfIntroService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/classrooms/{classroomId}/self-intro/questions")
public class SelfIntroController {

    private final SelfIntroService selfIntroService;

    // 기존 조회
    @GetMapping
    public List<String> getQuestions(@PathVariable Long classroomId,
                                     @AuthenticationPrincipal CustomUserDetails principal) {
        return selfIntroService.getClassroomQuestions(classroomId, principal.getMemberId());
    }

    // 새 질문 추가
    @PostMapping
    public void addQuestion(@PathVariable Long classroomId,
                            @AuthenticationPrincipal CustomUserDetails principal,
                            @RequestBody @Valid SelfIntroQuestionCreateRequest req) {
        selfIntroService.addQuestion(classroomId, principal.getMemberId(), req);
    }

    // 수정
    @PatchMapping("/{questionId}")
    public void updateQuestion(@PathVariable Long classroomId,
                               @PathVariable Long questionId,
                               @AuthenticationPrincipal CustomUserDetails principal,
                               @RequestBody @Valid SelfIntroQuestionUpdateRequest req) {
        selfIntroService.updateQuestion(classroomId, questionId, principal.getMemberId(), req);
    }

    // 삭제
    @DeleteMapping("/{questionId}")
    public void deleteQuestion(@PathVariable Long classroomId,
                               @PathVariable Long questionId,
                               @AuthenticationPrincipal CustomUserDetails principal) {
        selfIntroService.deleteQuestion(classroomId, questionId, principal.getMemberId());
    }

    // 순서 재정렬
    @PutMapping("/order")
    public void reorder(@PathVariable Long classroomId,
                        @AuthenticationPrincipal CustomUserDetails principal,
                        @RequestBody SelfIntroOrderRequest req) {
        selfIntroService.reorderQuestions(classroomId, principal.getMemberId(), req);
    }
}
