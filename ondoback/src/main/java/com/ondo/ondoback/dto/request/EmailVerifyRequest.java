package com.ondo.ondoback.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;


@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class EmailVerifyRequest {

    @NotBlank
    @Email
    private String email;
    
    private boolean isRegister;
}
