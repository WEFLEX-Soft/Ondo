package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.constant.ApiPath;
import com.ondo.ondoback.common.constant.ExpiredTime;
import com.ondo.ondoback.common.exception.MemberStatusException;
import com.ondo.ondoback.common.exception.NotFoundMemberException;
import com.ondo.ondoback.common.util.CookieUtil;
import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.dto.request.*;
import com.ondo.ondoback.dto.response.*;
import com.ondo.ondoback.service.MemberService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping(ApiPath.V1 + "/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @PostMapping("/email-verifications/register")
    public StatusResponse sendVerificationCodeForRegister(@Valid @RequestBody EmailVerifyRequest request) {
        boolean isRegister = true;
        memberService.sendVerificationCode(request, isRegister);
        return StatusResponse.of(HttpStatus.OK, "Pending: Email Verification Required");
    }

    @PostMapping("/email-verifications/register/confirm")
    public EmailVerifyConfirmResponse verifyEmailForRegister(@Valid @RequestBody EmailVerifyConfirmRequest request) {
        boolean isRegister = true;
        return memberService.verifyEmail(request, isRegister);
    }

    @PostMapping
    public RegisterResponse register(@Valid @RequestBody RegisterRequest request) {
        return memberService.register(request);
    }

    @PostMapping("/email-verifications/reset-password")
    public StatusResponse sendVerificationCodeForResetPassword(@Valid @RequestBody EmailVerifyRequest request) {
        boolean isRegister = false;
        try {
            memberService.sendVerificationCode(request, isRegister);
        } catch (NotFoundMemberException e) {
            log.warn("Not found member: {}", request.getEmail());
        } catch (MemberStatusException e) {
            log.warn("This is a deactivated account.");
        }
        return StatusResponse.of(HttpStatus.OK, "Pending: Email Verification Required");
    }

    @PostMapping("/email-verifications/reset-password/confirm")
    public EmailVerifyConfirmResponse verifyEmailForResetPassword(@Valid @RequestBody EmailVerifyConfirmRequest request) {
        boolean isRegister = false;
        return memberService.verifyEmail(request, isRegister);
    }

    @PostMapping("/password-resets")
    public StatusResponse resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        memberService.resetPassword(request);
        return StatusResponse.of(HttpStatus.OK, "Complete reset password");
    }

    @GetMapping("/me")
    public MemberResponse getMyInfo(@AuthenticationPrincipal CustomUserDetails userDetails) {

        Long memberId = userDetails.getMemberId();
        return memberService.getMemberInfo(memberId);
    }

    @PatchMapping("/me/username")
    public ModifyUsernameResponse modifyUsername(@AuthenticationPrincipal CustomUserDetails userDetails
            , @Valid @RequestBody ModifyUsernameRequest request) {

        Long memberId = userDetails.getMemberId();
        return memberService.modifyUsername(memberId, request);
    }

    @PatchMapping("/me/password")
    public ModifyPasswordResponse modifyPassword(@AuthenticationPrincipal CustomUserDetails userDetails
            , @Valid @RequestBody ModifyPasswordRequest request, HttpServletResponse response) {

        ModifyPasswordResponse modifyPasswordResponse = memberService.modifyPassword(userDetails, request);

        response.setHeader("Authorization", "Bearer " + modifyPasswordResponse.getAccessToken());
        response.addCookie(CookieUtil.createCookie("refresh", modifyPasswordResponse.getRefreshToken(), ExpiredTime.COOKIE_REFRESH_MAX_AGE));

        return modifyPasswordResponse;
    }

}
