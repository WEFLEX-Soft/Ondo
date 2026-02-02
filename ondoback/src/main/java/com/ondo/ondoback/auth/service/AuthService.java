package com.ondo.ondoback.auth.service;

import com.ondo.ondoback.auth.dto.request.LoginRequest;
import com.ondo.ondoback.auth.dto.response.LoginResponse;

public interface AuthService {

    LoginResponse login(LoginRequest request);

    void logout(String accessToken, String refreshToken);
}
