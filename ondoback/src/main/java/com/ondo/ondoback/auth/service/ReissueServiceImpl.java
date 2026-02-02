package com.ondo.ondoback.auth.service;

import com.ondo.ondoback._global.common.constant.CommonErrorMessage;
import com.ondo.ondoback._global.exception.BadRequestException;
import com.ondo.ondoback.auth.dto.response.ReissueResponse;
import com.ondo.ondoback.auth.jwt.JwtUtil;
import com.ondo.ondoback.auth.repository.RefreshTokenRepository;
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
            throw new BadRequestException(CommonErrorMessage.notFoundRefreshToken);
        }

        Claims claims = null;
        try {
            claims = jwtUtil.extractAllClaims(refresh);
        } catch (ExpiredJwtException e) {
            log.error(CommonErrorMessage.refreshTokenExpired);
            throw new BadRequestException(CommonErrorMessage.refreshTokenExpired);
        } catch (JwtException e) {
            log.error(CommonErrorMessage.invalidRefreshToken);
            throw new BadRequestException(CommonErrorMessage.invalidRefreshToken);
        }

        String category = claims.get("category", String.class);
        if (!category.equals("refresh")) {
            log.error(CommonErrorMessage.notRefreshToken);
            throw new BadRequestException(CommonErrorMessage.notRefreshToken);
        }

        Long memberId = claims.get("id", Long.class);
        String identifier = claims.get("identifier", String.class);

        if (!refreshTokenRepository.existsRefreshToken(memberId, identifier, refresh)) {
            log.error(CommonErrorMessage.notFoundRefreshToken);
            throw new BadRequestException(CommonErrorMessage.notFoundRefreshToken);
        }

        String email = claims.get("email", String.class);
        String role = claims.get("role", String.class);
        Long authVersion = claims.get("version", Long.class);

        String newAccessToken = jwtUtil.createAccessToken(memberId, email, role, authVersion);
        String newRefreshToken = jwtUtil.createRefreshToken(memberId, email, role, authVersion);

        refreshTokenRepository.deleteRefreshToken(memberId, identifier);
        refreshTokenRepository.save(memberId, jwtUtil.getIdentifier(newRefreshToken), newRefreshToken);

        return ReissueResponse.of(newAccessToken, newRefreshToken);
    }
}
