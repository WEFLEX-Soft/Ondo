package com.ondo.ondoback.service;

import com.ondo.ondoback.dto.request.EmailVerifyConfirmRequest;
import com.ondo.ondoback.dto.request.EmailVerifyRequest;
import com.ondo.ondoback.dto.request.RegisterRequest;
import com.ondo.ondoback.dto.response.EmailVerifyConfirmResponse;
import com.ondo.ondoback.dto.response.RegisterResponse;

public interface MemberService {

    void sendVerificationCode(EmailVerifyRequest request);

    EmailVerifyConfirmResponse verifyEmail(EmailVerifyConfirmRequest request);

    RegisterResponse register(RegisterRequest request);
}
