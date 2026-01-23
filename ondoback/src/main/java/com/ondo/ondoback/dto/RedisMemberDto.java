package com.ondo.ondoback.dto;

import com.ondo.ondoback.domain.enums.AuthProvider;
import com.ondo.ondoback.dto.request.RegisterRequest;
import lombok.Data;

@Data
public class RedisMemberDto {

    private String email;
    private String username;
    private String password;
    private AuthProvider authProvider;

    private RedisMemberDto(String email, String username, String password, AuthProvider authProvider) {
        this.email = email;
        this.username = username;
        this.password = password;
        this.authProvider = authProvider;
    }

    public static RedisMemberDto of(RegisterRequest req, String username, AuthProvider authProvider) {
        return new RedisMemberDto(req.getEmail(), username, req.getPassword(), authProvider);
    }

}
