package com.ondo.ondoback.controller;

import com.ondo.ondoback.dto.RegisterRequest;
import com.ondo.ondoback.dto.RegisterSuccessResponse;
import com.ondo.ondoback.dto.StatusResponse;
import com.ondo.ondoback.service.MemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @PostMapping
    public StatusResponse tempRegister(@Valid @RequestBody RegisterRequest request) {
        memberService.tempRegister(request);
        return StatusResponse.of(HttpStatus.OK, "이메일 인증하면 회원가입 완료");
    }

    @GetMapping("/verify")
    public RegisterSuccessResponse verifyEmail(@RequestParam String token) {
        return memberService.register(token);
    }
}
