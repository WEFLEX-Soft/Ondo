package com.ondo.ondoback.dto.request;


import com.ondo.ondoback.common.validation.AlphaNumericSpecialCharOnly;
import com.ondo.ondoback.common.validation.PasswordComplexity;
import com.ondo.ondoback.common.validation.Username;
import com.ondo.ondoback.domain.enums.MemberRole;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;


@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RegisterRequest {

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Username
    private String username;

    @NotBlank
    @AlphaNumericSpecialCharOnly
    @PasswordComplexity
    private String password;

    @NotBlank
    private String confirmPassword;

    @NotBlank
    private MemberRole role;

    @NotBlank
    private String token;

    @AssertTrue(message = "Passwords don't match")
    public boolean isPasswordConfirmed() {
        return password != null && password.equals(confirmPassword);
    }

    public void setPassword(String password) {
        this.password = password;
    }
}

