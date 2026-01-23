package com.ondo.ondoback.repository;

public interface AccessTokenRepository {

    void save(String token, Long time);

    boolean existsAccessToken(String token);
}
