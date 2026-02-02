package com.ondo.ondoback.member.repository;

import com.ondo.ondoback._global.common.constant.ExpiredTime;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Repository
@RequiredArgsConstructor
public class AuthVersionRepositoryRedis implements AuthVersionRepository {

    private final StringRedisTemplate redisTemplate;

    @Override
    public void saveAuthVersion(Long memberId, Long version) {
        String key = "member:version:" + memberId;
        redisTemplate.opsForValue().set(key, version.toString(), ExpiredTime.ACCESS_TOKEN_EXPIRED_TIME, TimeUnit.MINUTES);
    }

    @Override
    public Optional<String> findAuthVersion(Long memberId) {
        String key = "member:version:" + memberId;
        return Optional.ofNullable(redisTemplate.opsForValue().get(key));
    }
}
