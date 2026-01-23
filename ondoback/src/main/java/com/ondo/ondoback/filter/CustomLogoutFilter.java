package com.ondo.ondoback.filter;

import com.ondo.ondoback.common.constant.ApiPath;
import com.ondo.ondoback.common.constant.CommonErrorMessage;
import com.ondo.ondoback.common.constant.ExpiredTime;
import com.ondo.ondoback.common.exception.TokenException;
import com.ondo.ondoback.common.util.CookieUtil;
import com.ondo.ondoback.common.util.JwtUtil;
import com.ondo.ondoback.common.util.ResponseUtil;
import com.ondo.ondoback.repository.AccessTokenRepository;
import com.ondo.ondoback.repository.RefreshTokenRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.web.filter.GenericFilterBean;

import java.io.IOException;
import java.util.Arrays;
import java.util.Date;
import java.util.Optional;

@Slf4j
public class CustomLogoutFilter extends GenericFilterBean {

    private final JwtUtil jwtUtil;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AccessTokenRepository accessTokenRepository;

    public CustomLogoutFilter(JwtUtil jwtUtil, RefreshTokenRepository refreshTokenRepository
            , AccessTokenRepository accessTokenRepository) {
        this.jwtUtil = jwtUtil;
        this.refreshTokenRepository = refreshTokenRepository;
        this.accessTokenRepository = accessTokenRepository;
    }


    @Override
    public void doFilter(ServletRequest servletRequest, ServletResponse servletResponse, FilterChain filterChain) throws IOException, ServletException {
        doFilter((HttpServletRequest) servletRequest, (HttpServletResponse) servletResponse, filterChain);
    }

    private void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws IOException, ServletException {

        String requestUri = request.getRequestURI();
        if (!requestUri.equals(ApiPath.V1 + "/auth/logout")) {
            filterChain.doFilter(request, response);
            return;
        }

        String requestMethod = request.getMethod();
        if (!requestMethod.equals("POST")) {
            filterChain.doFilter(request, response);
            return;
        }

        deleteRefreshToken(request, response);
        addToBlacklist(request);

        ResponseUtil.setResponse(response, "Success Logout", HttpStatus.OK);

    }

    private void deleteRefreshToken(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            String refresh = Arrays.stream(Optional.ofNullable(request.getCookies()).orElse(new Cookie[0]))
                    .filter(cookie -> "refresh".equals(cookie.getName()))
                    .findFirst()
                    .map(Cookie::getValue)
                    .orElse(null);

            if (refresh == null) {
                log.warn(CommonErrorMessage.notFoundRefreshToken);
                throw new TokenException(CommonErrorMessage.notFoundRefreshToken);
            }

            Claims claims = null;
            try {
                claims = jwtUtil.extractAllClaims(refresh);
            } catch (ExpiredJwtException e) {
                log.warn(CommonErrorMessage.refreshTokenExpired);
                throw new TokenException(CommonErrorMessage.refreshTokenExpired);
            } catch (JwtException e) {
                log.warn(CommonErrorMessage.invalidRefreshToken);
                throw new TokenException(CommonErrorMessage.invalidRefreshToken);
            }

            String category = claims.get("category", String.class);
            if (!category.equals("refresh")) {
                log.warn(CommonErrorMessage.notRefreshToken);
                throw new TokenException(CommonErrorMessage.notRefreshToken);
            }

            Long memberId = claims.get("id", Long.class);
            String identifier = claims.get("identifier", String.class);

            if (!refreshTokenRepository.existsRefreshToken(memberId, identifier, refresh)) {
                log.warn(CommonErrorMessage.notFoundRefreshToken);
                throw new TokenException(CommonErrorMessage.notFoundRefreshToken);
            }

            refreshTokenRepository.deleteRefreshToken(memberId, identifier);

        } catch (TokenException e) {
            log.error("error catch: ", e);
        } finally {
            Cookie cookie = CookieUtil.createCookie("refresh", null, ExpiredTime.COOKIE_DELETE_AGE);

            response.addCookie(cookie);
        }
    }

    private void addToBlacklist(HttpServletRequest request) throws IOException {

        String authorization = request.getHeader("Authorization");

        if (authorization == null || !authorization.startsWith("Bearer ")) {
            log.warn(CommonErrorMessage.notFoundAccessToken);
            return;
        }

        String accessToken = authorization.split(" ")[1];

        Claims claims = null;
        try {
            claims = jwtUtil.extractAllClaims(accessToken);

        } catch (ExpiredJwtException e) {
            log.warn(CommonErrorMessage.accessTokenExpired);
            return;

        } catch (JwtException e) {
            log.warn(CommonErrorMessage.invalidAccessToken);
            return;
        }

        String category = claims.get("category", String.class);
        if (!category.equals("access")) {
            log.warn(CommonErrorMessage.notAccessToken);
            return;
        }

        long restTime = claims.getExpiration().getTime() - new Date().getTime();

        accessTokenRepository.save(accessToken, restTime);
    }
}
