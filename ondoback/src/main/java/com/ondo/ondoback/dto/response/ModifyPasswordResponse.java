package com.ondo.ondoback.dto.response;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ModifyPasswordResponse {

    private String accessToken;
    private String refreshToken;
    private String message;

    private ModifyPasswordResponse(String accessToken, String refreshToken, String message) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.message = message;
    }

    public static ModifyPasswordResponse of(String accessToken, String refreshToken, String message) {
        return new ModifyPasswordResponse(accessToken, refreshToken, message);
    }
}
