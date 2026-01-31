package com.ondo.ondoback.member.dto.response;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ModifyUsernameResponse {

    private String username;

    public ModifyUsernameResponse(String username) {
        this.username = username;
    }
}
