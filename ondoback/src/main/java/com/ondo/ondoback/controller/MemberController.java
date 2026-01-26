package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.constant.ApiPath;
import com.ondo.ondoback.dto.request.EmailVerifyConfirmRequest;
import com.ondo.ondoback.dto.request.EmailVerifyRequest;
import com.ondo.ondoback.dto.request.RegisterRequest;
import com.ondo.ondoback.dto.response.EmailVerifyConfirmResponse;
import com.ondo.ondoback.dto.response.RegisterResponse;
import com.ondo.ondoback.dto.response.StatusResponse;
import com.ondo.ondoback.service.MemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(ApiPath.V1 + "/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @PostMapping("/email/send")
    public StatusResponse sendVerificationCode(@Valid @RequestBody EmailVerifyRequest request) {
        memberService.sendVerificationCode(request);
        return StatusResponse.of(HttpStatus.OK, "Registration Pending: Email Verification Required");
    }

    @PostMapping("/email/verify")
    public EmailVerifyConfirmResponse verifyEmailResponse(@Valid @RequestBody EmailVerifyConfirmRequest request) {
        return memberService.verifyEmail(request);
    }

    @PostMapping
    public RegisterResponse register(@Valid @RequestBody RegisterRequest request) {
        return memberService.register(request);
    }
}
