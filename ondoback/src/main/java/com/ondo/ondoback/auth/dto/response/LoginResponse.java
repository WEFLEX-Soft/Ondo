package com.ondo.ondoback.auth.dto.response;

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
    private String memberUsername;
    private String role;

    private LoginResponse(String accessToken, String refreshToken, Long memberId, String email, String memberUsername, String role) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.memberId = memberId;
        this.email = email;
        this.memberUsername = memberUsername;
        this.role = role;
    }

    public static LoginResponse of(String accessToken, String refreshToken, Long memberId, String email, String memberUsername, String role) {
        return new LoginResponse(accessToken, refreshToken, memberId, email, memberUsername, role);
    }
}
