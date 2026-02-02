package com.ondo.ondoback.member.dto.request;

import com.ondo.ondoback._global.validation.Username;
import jakarta.validation.constraints.NotBlank;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ModifyUsernameRequest {

    @NotBlank
    @Username
    private String username;

}
