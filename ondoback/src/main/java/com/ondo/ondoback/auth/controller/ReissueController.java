package com.ondo.ondoback.auth.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback._global.common.constant.ExpiredTime;
import com.ondo.ondoback._global.common.util.CookieUtil;
import com.ondo.ondoback.auth.dto.response.ReissueResponse;
import com.ondo.ondoback.auth.service.ReissueService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.Optional;

@Tag(name = "Auth", description = "인증 관련 (로그인/로그아웃/jwt) API")
@Slf4j
@RestController
@RequestMapping(ApiPath.PATH + "/auth")
@RequiredArgsConstructor
public class ReissueController {

    private final ReissueService reissueService;

    @PostMapping("/reissue")
    public ApiResponse<ReissueResponse> reissue(HttpServletRequest request, HttpServletResponse response) {

        String refresh = Arrays.stream(Optional.ofNullable(request.getCookies()).orElse(new Cookie[0]))
                .filter(cookie -> "refresh".equals(cookie.getName()))
                .findFirst()
                .map(Cookie::getValue)
                .orElse(null);

        log.info("refresh: {}", refresh);
        ReissueResponse reissueResponse = reissueService.reissue(refresh);

        response.setHeader("Authorization", "Bearer " + reissueResponse.getAccessToken());
        response.addCookie(CookieUtil.createCookie("refresh", reissueResponse.getRefreshToken(), ExpiredTime.COOKIE_REFRESH_MAX_AGE));

        return ApiResponse.ok(reissueResponse);
    }

}
