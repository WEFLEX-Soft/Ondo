package com.ondo.ondoback.auth.repository;

public interface RefreshTokenRepository {

    void save(Long memberId, String identifier, String refreshToken);

    boolean existsRefreshToken(Long memberId, String identifier, String refreshToken);

    void deleteRefreshToken(Long memberId, String identifier);

    void deleteRefreshTokenByMemberId(Long memberId);


}
