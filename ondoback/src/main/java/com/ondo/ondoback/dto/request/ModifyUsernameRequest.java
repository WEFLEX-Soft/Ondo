package com.ondo.ondoback.dto.request;

import com.ondo.ondoback.common.validation.Username;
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
