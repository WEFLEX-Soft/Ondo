package com.ondo.ondoback.service;

import com.ondo.ondoback.dto.request.LoginRequest;
import com.ondo.ondoback.dto.response.LoginResponse;

public interface AuthService {

    LoginResponse login(LoginRequest request);

    void logout(String accessToken, String refreshToken);
}
