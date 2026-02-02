package com.ondo.ondoback.member.dto.request;


import com.fasterxml.jackson.annotation.JsonIgnore;
import com.ondo.ondoback._global.validation.AlphaNumericSpecialCharOnly;
import com.ondo.ondoback._global.validation.PasswordComplexity;
import com.ondo.ondoback._global.validation.Username;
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
    private String role;

    @NotBlank
    private String token;

    @AssertTrue(message = "Passwords don't match")
    @JsonIgnore
    public boolean isPasswordConfirmed() {
        return password != null && password.equals(confirmPassword);
    }

    public void setPassword(String password) {
        this.password = password;
    }
}

