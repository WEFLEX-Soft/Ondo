package com.ondo.ondoback.auth.service;

import com.ondo.ondoback._global.common.constant.CommonErrorMessage;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.auth.dto.request.LoginRequest;
import com.ondo.ondoback.auth.dto.response.LoginResponse;
import com.ondo.ondoback.auth.jwt.JwtUtil;
import com.ondo.ondoback.auth.repository.AccessTokenRepository;
import com.ondo.ondoback.auth.repository.RefreshTokenRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Service;

import java.util.Date;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AccessTokenRepository accessTokenRepository;

    @Override
    public LoginResponse login(LoginRequest request) {

        String username = request.getEmail();
        String password = request.getPassword();

        UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(username, password);

        // 여기서 실패하면 AuthenticationException 발생 -> ControllerAdvice에서 처리)
        Authentication authentication = authenticationManager.authenticate(authToken);

        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long memberId = customUserDetails.getMemberId();
        String email = customUserDetails.getUsername();

        String role = authentication.getAuthorities().stream()
                .findFirst()
                .map(GrantedAuthority::getAuthority)
                .orElseThrow(() -> new IllegalStateException("Authorities not found."));

        Long authVersion = customUserDetails.getAuthVersion();

        String access = jwtUtil.createAccessToken(memberId, email, role, authVersion);
        String refresh = jwtUtil.createRefreshToken(memberId, email, role, authVersion);
        refreshTokenRepository.save(memberId, jwtUtil.getIdentifier(refresh), refresh);

        String memberName = customUserDetails.getMemberName();
        return LoginResponse.of(access, refresh, memberId, email, memberName, role);
    }

    @Override
    public void logout(String accessToken, String refreshToken) {
        if (accessToken != null) {
            addToBlacklist(accessToken);
        }

        if (refreshToken != null) {
            deleteRefreshToken(refreshToken);
        }
    }

    private void addToBlacklist(String accessToken) {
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
        log.info("restTime: {}", restTime);

        accessTokenRepository.save(accessToken, restTime);
    }

    private void deleteRefreshToken(String refreshToken) {

        Claims claims = null;
        try {
            claims = jwtUtil.extractAllClaims(refreshToken);
        } catch (ExpiredJwtException e) {
            log.warn(CommonErrorMessage.refreshTokenExpired);
            return;
        } catch (JwtException e) {
            log.warn(CommonErrorMessage.invalidRefreshToken);
            return;
        }

        String category = claims.get("category", String.class);
        if (!category.equals("refresh")) {
            log.warn(CommonErrorMessage.notRefreshToken);
            return;
        }

        Long memberId = claims.get("id", Long.class);
        String identifier = claims.get("identifier", String.class);

        if (!refreshTokenRepository.existsRefreshToken(memberId, identifier, refreshToken)) {
            log.warn(CommonErrorMessage.notFoundRefreshToken);
            return;
        }

        refreshTokenRepository.deleteRefreshToken(memberId, identifier);
    }
}
