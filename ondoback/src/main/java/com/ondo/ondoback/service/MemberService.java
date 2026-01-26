package com.ondo.ondoback.service;

import com.ondo.ondoback.dto.request.EmailVerifyConfirmRequest;
import com.ondo.ondoback.dto.request.EmailVerifyRequest;
import com.ondo.ondoback.dto.request.RegisterRequest;
import com.ondo.ondoback.dto.request.ResetPasswordRequest;
import com.ondo.ondoback.dto.response.EmailVerifyConfirmResponse;
import com.ondo.ondoback.dto.response.MemberResponse;
import com.ondo.ondoback.dto.response.RegisterResponse;

public interface MemberService {

    void sendVerificationCode(EmailVerifyRequest request, boolean isRegister);

    EmailVerifyConfirmResponse verifyEmail(EmailVerifyConfirmRequest request, boolean isRegister);

    RegisterResponse register(RegisterRequest request);

    void resetPassword(ResetPasswordRequest request);

    MemberResponse getMemberInfo(Long memberId);
}
