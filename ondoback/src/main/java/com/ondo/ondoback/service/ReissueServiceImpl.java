package com.ondo.ondoback.service;

import com.ondo.ondoback.common.constant.CommonErrorMessage;
import com.ondo.ondoback.common.exception.TokenException;
import com.ondo.ondoback.common.util.JwtUtil;
import com.ondo.ondoback.dto.response.ReissueResponse;
import com.ondo.ondoback.repository.RefreshTokenRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReissueServiceImpl implements ReissueService {

    private final JwtUtil jwtUtil;
    private final RefreshTokenRepository refreshTokenRepository;

    @Override
    public ReissueResponse reissue(String refresh) {
        if (refresh == null) {
            log.info(CommonErrorMessage.notFoundRefreshToken);
            throw new TokenException(CommonErrorMessage.notFoundRefreshToken);
        }

        Claims claims = null;
        try {
            claims = jwtUtil.extractAllClaims(refresh);
        } catch (ExpiredJwtException e) {
            log.error(CommonErrorMessage.refreshTokenExpired);
            throw new TokenException(CommonErrorMessage.refreshTokenExpired);
        } catch (JwtException e) {
            log.error(CommonErrorMessage.invalidRefreshToken);
            throw new TokenException(CommonErrorMessage.invalidRefreshToken);
        }

        String category = claims.get("category", String.class);
        if (!category.equals("refresh")) {
            log.error(CommonErrorMessage.notRefreshToken);
            throw new TokenException(CommonErrorMessage.notRefreshToken);
        }

        Long memberId = claims.get("id", Long.class);
        String identifier = claims.get("identifier", String.class);

        if (!refreshTokenRepository.existsRefreshToken(memberId, identifier, refresh)) {
            log.error(CommonErrorMessage.notFoundRefreshToken);
            throw new TokenException(CommonErrorMessage.notFoundRefreshToken);
        }

        String email = claims.get("email", String.class);
        String role = claims.get("role", String.class);
        String memberUsername = claims.get("username", String.class);

        String newAccessToken = jwtUtil.createAccessToken(memberId, email, memberUsername, role);
        String newRefreshToken = jwtUtil.createRefreshToken(memberId, email, memberUsername, role);

        refreshTokenRepository.deleteRefreshToken(memberId, identifier);
        refreshTokenRepository.save(memberId, jwtUtil.getIdentifier(newRefreshToken), newRefreshToken);

        return ReissueResponse.of(newAccessToken, newRefreshToken);
    }
}
