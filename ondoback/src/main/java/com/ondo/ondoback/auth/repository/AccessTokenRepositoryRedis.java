package com.ondo.ondoback.auth.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.concurrent.TimeUnit;

@Repository
@RequiredArgsConstructor
public class AccessTokenRepositoryRedis implements AccessTokenRepository {

    private static final String KEY_PREFIX = "AC:blacklist:";
    private final StringRedisTemplate redisTemplate;

    @Override
    public void save(String token, Long time) {
        String key = KEY_PREFIX + token;
        redisTemplate.opsForValue().set(key, "expired", time, TimeUnit.MILLISECONDS);
    }

    @Override
    public boolean existsAccessToken(String token) {
        String key = KEY_PREFIX + token;
        return redisTemplate.hasKey(key);
    }
}
