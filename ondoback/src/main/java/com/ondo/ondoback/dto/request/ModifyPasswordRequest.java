package com.ondo.ondoback.dto.request;

import com.ondo.ondoback.common.validation.AlphaNumericSpecialCharOnly;
import com.ondo.ondoback.common.validation.PasswordComplexity;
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
    public boolean isPasswordConfirmed() {
        return newPassword != null && newPassword.equals(confirmPassword);
    }
}
