package com.ondo.ondoback.member.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback.member.dto.request.EmailVerifyConfirmRequest;
import com.ondo.ondoback.member.dto.request.EmailVerifyRequest;
import com.ondo.ondoback.member.dto.request.RegisterRequest;
import com.ondo.ondoback.member.dto.response.EmailVerifyConfirmResponse;
import com.ondo.ondoback.member.dto.response.RegisterResponse;
import com.ondo.ondoback.member.service.MemberService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Member", description = "유저 관련 API")
@Slf4j
@RestController
@RequestMapping(ApiPath.PATH + "/members")
@RequiredArgsConstructor
public class RegisterController {

    private final MemberService memberService;

    @PostMapping("/email-verifications/register")
    public ApiResponse<Void> sendVerificationCodeForRegister(@Valid @RequestBody EmailVerifyRequest request) {
        boolean isRegister = true;
        memberService.sendVerificationCode(request, isRegister);
        return ApiResponse.ok(null);
    }

    @PostMapping("/email-verifications/register/confirm")
    public ApiResponse<EmailVerifyConfirmResponse> verifyEmailForRegister(@Valid @RequestBody EmailVerifyConfirmRequest request) {
        boolean isRegister = true;
        EmailVerifyConfirmResponse emailVerifyConfirmResponse = memberService.verifyEmail(request, isRegister);
        return ApiResponse.ok(emailVerifyConfirmResponse);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RegisterResponse> register(@Valid @RequestBody RegisterRequest request) {
        RegisterResponse registerResponse = memberService.register(request);
        return ApiResponse.created(registerResponse);
    }
}
