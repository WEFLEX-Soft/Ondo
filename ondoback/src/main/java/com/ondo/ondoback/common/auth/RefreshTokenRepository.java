package com.ondo.ondoback.common.auth;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.time.Duration;
import java.util.Optional;

@Repository
public class RefreshTokenRepository {

    private static final String KEY_PREFIX = "RT:";
    private final RedisTemplate<String, String> redisTemplate;

    public RefreshTokenRepository(@Qualifier("redisTemplate") RedisTemplate<String, String> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public void save(String userId, String refreshToken, long ttlMillis) {
        String key = KEY_PREFIX + userId;
        String trimmed = refreshToken != null ? refreshToken.trim() : null;
        redisTemplate.opsForValue().set(key, trimmed, Duration.ofMillis(ttlMillis));
    }

    public Optional<String> findByUserId(String userId) {
        String key = KEY_PREFIX + userId;
        return Optional.ofNullable(redisTemplate.opsForValue().get(key));
    }

    public boolean deleteByUserId(String userId) {
        String key = KEY_PREFIX + userId;
        Boolean result = redisTemplate.delete(key);
        return Boolean.TRUE.equals(result);
    }

    public boolean existsByUserId(String userId) {
        String key = KEY_PREFIX + userId;
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }

    public boolean updateExpirationTime(String userId, long ttlMillis) {
        String key = KEY_PREFIX + userId;
        String token = redisTemplate.opsForValue().get(key);
        if (token == null) return false;
        redisTemplate.opsForValue().set(key, token, Duration.ofMillis(ttlMillis));
        return true;
    }
}
