package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.constant.ApiPath;
import com.ondo.ondoback.common.constant.ExpiredTime;
import com.ondo.ondoback.common.util.CookieUtil;
import com.ondo.ondoback.dto.request.LoginRequest;
import com.ondo.ondoback.dto.response.LoginResponse;
import com.ondo.ondoback.dto.response.StatusResponse;
import com.ondo.ondoback.service.AuthService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.Optional;

@Slf4j
@RestController
@RequestMapping(ApiPath.V1 + "/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request, HttpServletResponse response) {

        LoginResponse loginResponse = authService.login(request);

        response.setHeader("Authorization", "Bearer " + loginResponse.getAccessToken());
        response.addCookie(CookieUtil.createCookie("refresh", loginResponse.getRefreshToken(), ExpiredTime.COOKIE_REFRESH_MAX_AGE));

        return loginResponse;
    }

    @PostMapping("/logout")
    public StatusResponse logout(HttpServletRequest request, HttpServletResponse response) {

        String authorization = request.getHeader("Authorization");

        String accessToken = null;
        if (authorization != null && authorization.startsWith("Bearer ")) {
            accessToken = authorization.split(" ")[1];
        }

        String refreshToken = Arrays.stream(Optional.ofNullable(request.getCookies()).orElse(new Cookie[0]))
                .filter(cookie -> "refresh".equals(cookie.getName()))
                .findFirst()
                .map(Cookie::getValue)
                .orElse(null);

        authService.logout(accessToken, refreshToken);

        response.addCookie(CookieUtil.createCookie("refresh", null, ExpiredTime.COOKIE_DELETE_AGE));

        return StatusResponse.of(HttpStatus.OK, "Logout Success");
    }
}
