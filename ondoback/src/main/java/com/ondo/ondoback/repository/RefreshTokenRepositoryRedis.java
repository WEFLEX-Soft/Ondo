package com.ondo.ondoback.repository;

import com.ondo.ondoback.common.constant.ExpiredTime;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.concurrent.TimeUnit;

@Slf4j
@Repository
@RequiredArgsConstructor
public class RefreshTokenRepositoryRedis implements RefreshTokenRepository {

    private static final String KEY_PREFIX = "RT:";
    private final StringRedisTemplate redisTemplate;

    @Override
    public void save(Long memberId, String identifier, String refreshToken) {
        String key = KEY_PREFIX + memberId + ":" + identifier;
        redisTemplate.opsForValue().set(key, refreshToken, ExpiredTime.REFRESH_TOKEN_EXPIRED_TIME, TimeUnit.MILLISECONDS);
    }

    @Override
    public boolean existsRefreshToken(Long memberId, String identifier, String refreshToken) {
        String key = KEY_PREFIX + memberId + ":" + identifier;
        String value = redisTemplate.opsForValue().get(key);
        if (refreshToken.equals(value)) return true;
        return false;
    }

    @Override
    public void deleteRefreshToken(Long memberId, String identifier) {
        String key = KEY_PREFIX + memberId + ":" + identifier;
        redisTemplate.delete(key);
    }
}
