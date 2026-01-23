package com.ondo.ondoback.dto.request;


import com.ondo.ondoback.common.validation.AlphaNumericSpecialCharOnly;
import com.ondo.ondoback.common.validation.PasswordComplexity;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RegisterRequest {

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @AlphaNumericSpecialCharOnly
    @PasswordComplexity
    private String password;

    @NotBlank
    private String confirmPassword;

    @AssertTrue(message = "Passwords don't match")
    public boolean isPasswordConfirmed() {
        return password != null && password.equals(confirmPassword);
    }
}

