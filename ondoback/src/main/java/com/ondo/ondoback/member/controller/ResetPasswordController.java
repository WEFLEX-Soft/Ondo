package com.ondo.ondoback.member.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback._global.exception.ConflictException;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.member.dto.request.EmailVerifyConfirmRequest;
import com.ondo.ondoback.member.dto.request.EmailVerifyRequest;
import com.ondo.ondoback.member.dto.request.ResetPasswordRequest;
import com.ondo.ondoback.member.dto.response.EmailVerifyConfirmResponse;
import com.ondo.ondoback.member.service.MemberService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Member", description = "유저 관련 API")
@Slf4j
@RestController
@RequestMapping(ApiPath.PATH + "/members")
@RequiredArgsConstructor
public class ResetPasswordController {

    private final MemberService memberService;

    @PostMapping("/email-verifications/reset-password")
    public ApiResponse<Void> sendVerificationCodeForResetPassword(@Valid @RequestBody EmailVerifyRequest request) {
        boolean isRegister = false;
        try {
            memberService.sendVerificationCode(request, isRegister);
        } catch (NotFoundException e) {
            log.warn("Not found member: {}", request.getEmail());
        } catch (ConflictException e) {
            log.warn("This is a deactivated account.");
        }
        return ApiResponse.ok(null);
    }

    @PostMapping("/email-verifications/reset-password/confirm")
    public ApiResponse<EmailVerifyConfirmResponse> verifyEmailForResetPassword(@Valid @RequestBody EmailVerifyConfirmRequest request) {
        boolean isRegister = false;
        EmailVerifyConfirmResponse emailVerifyConfirmResponse = memberService.verifyEmail(request, isRegister);
        return ApiResponse.ok(emailVerifyConfirmResponse);
    }

    @PostMapping("/reset-password")
    public ApiResponse<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        memberService.resetPassword(request);
        return ApiResponse.ok(null);
    }
}