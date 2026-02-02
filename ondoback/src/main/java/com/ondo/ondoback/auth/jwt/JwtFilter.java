package com.ondo.ondoback.auth.jwt;

import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback._global.common.constant.CommonErrorMessage;
import com.ondo.ondoback._global.common.util.ResponseUtil;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.auth.dto.response.CheckReissueResponse;
import com.ondo.ondoback.auth.repository.AccessTokenRepository;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.member.repository.AuthVersionRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final AccessTokenRepository accessTokenRepository;
    private final AuthVersionRepository authVersionRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {

        String authorization = request.getHeader("Authorization");

        if (authorization == null || !authorization.startsWith("Bearer ")) {
            log.info(CommonErrorMessage.notFoundAccessToken);
            filterChain.doFilter(request, response);
            return;
        }

        String accessToken = authorization.split(" ")[1];

        Claims claims = null;
        Long memberId = null;
        Long tokenAuthVersion = null;
        try {
            if (accessTokenRepository.existsAccessToken(accessToken)) {
                log.error("The provided access token is on the blacklist.");
                throw new JwtException("The provided access token is on the blacklist.");
            }
            claims = jwtUtil.extractAllClaims(accessToken);
            memberId = claims.get("id", Long.class);
            tokenAuthVersion = claims.get("version", Long.class);

            Long currentAuthVersion = authVersionRepository.findAuthVersion(memberId)
                    .map(Long::parseLong)
                    .orElseGet(() -> null);

            if (currentAuthVersion != null && !currentAuthVersion.equals(tokenAuthVersion)) {
                log.error("The provided access token's authVersion is expired.");
                throw new JwtException("The provided access token's authVersion is expired.");
            }


        } catch (ExpiredJwtException e) {
            log.error(CommonErrorMessage.accessTokenExpired);
            CheckReissueResponse checkReissueResponse = new CheckReissueResponse(true);
            ResponseUtil.setResponse(response, CommonErrorMessage.accessTokenExpired, HttpStatus.UNAUTHORIZED, checkReissueResponse);
            return;

        } catch (JwtException e) {
            log.error(CommonErrorMessage.invalidAccessToken);
            CheckReissueResponse checkReissueResponse = new CheckReissueResponse(false);
            ResponseUtil.setResponse(response, CommonErrorMessage.invalidAccessToken, HttpStatus.UNAUTHORIZED, checkReissueResponse);
            return;
        }

        String category = claims.get("category", String.class);
        if (!category.equals("access")) {
            log.error(CommonErrorMessage.notAccessToken);
            CheckReissueResponse checkReissueResponse = new CheckReissueResponse(false);
            ResponseUtil.setResponse(response, CommonErrorMessage.notAccessToken, HttpStatus.UNAUTHORIZED, checkReissueResponse);
            return;
        }

        String email = claims.get("email", String.class);
        String role = claims.get("role", String.class);

        Member member = Member.jwtOf(memberId, email, role, tokenAuthVersion);
        CustomUserDetails customUserDetails = CustomUserDetails.forJwt(member);
        Authentication authToken = new UsernamePasswordAuthenticationToken(customUserDetails, null, customUserDetails.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(authToken);

        filterChain.doFilter(request, response);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {
        String path = request.getRequestURI();

        // 1. 제외할 경로들의 목록 (화이트리스트)
        // 주의: 정확하게 일치해야 하는 것과 하위 경로까지 포함하는 것을 구분해야 합니다.

        // [하위 경로 포함 (startsWith)]
        boolean isAuthPath = path.startsWith(ApiPath.PATH + "/auth/");
        boolean isEmailVerify = path.startsWith(ApiPath.PATH + "/members/email-verifications/");
        boolean isSwagger = path.startsWith("/swagger-ui") || path.startsWith("/v3/api-docs") || path.startsWith("/webjars");
        // /api/meeting/parent/child-info는 인증 필요 (학부모 자녀 정보 조회)
        boolean isTest = (path.startsWith("/api/meeting") || path.startsWith("/api/meeting-content"))
                && !path.equals("/api/meeting/parent/child-info");

        // [정확한 일치 (equals)]
        boolean isSignup = path.equals(ApiPath.PATH + "/members");
        boolean isPasswordReset = path.equals(ApiPath.PATH + "/members/password-resets");
        boolean isHealth = path.equals("/actuator/health");
        boolean isWebhook = path.equals("/api/livekit/webhook");
        boolean isError = path.equals("/error") || path.equals("/swagger-ui.html");

        return isAuthPath || isEmailVerify || isSwagger || isTest ||
                isSignup || isPasswordReset || isHealth || isWebhook || isError;
    }
}
