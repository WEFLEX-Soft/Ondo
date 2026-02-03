package com.ondo.ondoback.student.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Repository
@RequiredArgsConstructor
public class OndoRepositoryRedis implements OndoRepository {

    private static final String KEY_PREFIX = "ondo:";
    private static final Long ONDO_EXPIRED_TIME = 24 * 60 * 60 * 1000L;
    private final StringRedisTemplate redisTemplate;

    @Override
    public void save(Long studentId, Double ondo) {
        String key = KEY_PREFIX + studentId;
        redisTemplate.opsForValue().set(key, ondo.toString(), ONDO_EXPIRED_TIME, TimeUnit.MILLISECONDS);
    }

    @Override
    public Optional<String> findRecentOndo(Long studentId) {
        String key = KEY_PREFIX + studentId;
        return Optional.ofNullable(redisTemplate.opsForValue().get(key));
    }
}
