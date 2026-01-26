package com.ondo.ondoback.dto.response;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LoginResponse {

    private String accessToken;
    private String refreshToken;
    private Long memberId;
    private String email;
    private String role;

    private LoginResponse(String accessToken, String refreshToken, Long memberId, String email, String role) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.memberId = memberId;
        this.email = email;
        this.role = role;
    }

    public static LoginResponse of(String accessToken, String refreshToken, Long memberId, String email, String role) {
        return new LoginResponse(accessToken, refreshToken, memberId, email, role);
    }
}
