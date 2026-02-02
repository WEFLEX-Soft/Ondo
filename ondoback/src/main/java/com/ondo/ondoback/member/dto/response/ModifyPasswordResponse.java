package com.ondo.ondoback.member.dto.response;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ModifyPasswordResponse {

    private String accessToken;
    private String refreshToken;

    private ModifyPasswordResponse(String accessToken, String refreshToken) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
    }

    public static ModifyPasswordResponse of(String accessToken, String refreshToken) {
        return new ModifyPasswordResponse(accessToken, refreshToken);
    }
}
