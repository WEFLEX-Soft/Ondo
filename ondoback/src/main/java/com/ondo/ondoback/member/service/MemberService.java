package com.ondo.ondoback.member.service;

import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.member.dto.request.*;
import com.ondo.ondoback.member.dto.response.*;

public interface MemberService {

    void sendVerificationCode(EmailVerifyRequest request, boolean isRegister);

    EmailVerifyConfirmResponse verifyEmail(EmailVerifyConfirmRequest request, boolean isRegister);

    RegisterResponse register(RegisterRequest request);

    void resetPassword(ResetPasswordRequest request);

    MemberResponse getMemberInfo(Long memberId);

    ModifyUsernameResponse modifyUsername(Long memberId, ModifyUsernameRequest request);

    ModifyPasswordResponse modifyPassword(CustomUserDetails userDetails, ModifyPasswordRequest request);

    void delete(CustomUserDetails userDetails, DeleteMemberRequest request);
}
