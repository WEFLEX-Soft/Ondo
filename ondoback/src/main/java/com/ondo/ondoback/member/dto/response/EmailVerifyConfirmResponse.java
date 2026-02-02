package com.ondo.ondoback.member.dto.response;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class EmailVerifyConfirmResponse {

    private String token;

    public EmailVerifyConfirmResponse(String token) {
        this.token = token;
    }
}
