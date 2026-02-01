package com.ondo.ondoback.member.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.ondo.ondoback._global.validation.AlphaNumericSpecialCharOnly;
import com.ondo.ondoback._global.validation.PasswordComplexity;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ModifyPasswordRequest {

    private String password;

    @NotBlank
    @AlphaNumericSpecialCharOnly
    @PasswordComplexity
    private String newPassword;

    @NotBlank
    private String confirmPassword;

    @AssertTrue(message = "Passwords don't match")
    @JsonIgnore
    public boolean isPasswordConfirmed() {
        return newPassword != null && newPassword.equals(confirmPassword);
    }
}
