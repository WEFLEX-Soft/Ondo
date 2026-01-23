package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.constant.ApiPath;
import com.ondo.ondoback.common.constant.ExpiredTime;
import com.ondo.ondoback.common.util.CookieUtil;
import com.ondo.ondoback.dto.response.ReissueResponse;
import com.ondo.ondoback.service.ReissueService;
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

@Slf4j
@RestController
@RequestMapping(ApiPath.V1 + "/auth")
@RequiredArgsConstructor
public class ReissueController {

    private final ReissueService reissueService;

    @PostMapping("/reissue")
    public ReissueResponse reissue(HttpServletRequest request, HttpServletResponse response) {

        String refresh = Arrays.stream(Optional.ofNullable(request.getCookies()).orElse(new Cookie[0]))
                .filter(cookie -> "refresh".equals(cookie.getName()))
                .findFirst()
                .map(Cookie::getValue)
                .orElse(null);

        ReissueResponse reissueResponse = reissueService.reissue(refresh);

        response.setHeader("Authorization", "Bearer " + reissueResponse.getAccessToken());
        response.addCookie(CookieUtil.createCookie("refresh", reissueResponse.getRefreshToken(), ExpiredTime.COOKIE_REFRESH_MAX_AGE));

        return reissueResponse;
    }

}
