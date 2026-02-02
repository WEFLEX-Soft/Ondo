package com.ondo.ondoback.member.repository;

import com.ondo.ondoback._global.common.constant.ExpiredTime;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.concurrent.TimeUnit;

@Repository
@RequiredArgsConstructor
public class EmailVerifyRepositoryRedis implements EmailVerifyRepository {

    private final StringRedisTemplate redisTemplate;

    @Override
    public void saveVerificationCode(String email, String code, String keyPrefix) {
        String key = "verify:code:" + keyPrefix + ":" + email;
        redisTemplate.opsForValue().set(key, code, ExpiredTime.EMAIL_VERIFY_AGE, TimeUnit.MINUTES);
    }

    @Override
    public boolean existsVerificationCode(String email, String code, String keyPrefix) {
        String key = "verify:code:" + keyPrefix + ":" + email;
        String value = redisTemplate.opsForValue().get(key);
        if (code.equals(value)) return true;
        return false;
    }

    @Override
    public void saveVerificationToken(String email, String token, String keyPrefix) {
        String key = "verify:token:" + keyPrefix + ":" + email;
        redisTemplate.opsForValue().set(key, token, ExpiredTime.REGISTER_EXPIRED_TIME, TimeUnit.MINUTES);
    }

    @Override
    public boolean existsVerificationToken(String email, String token, String keyPrefix) {
        String key = "verify:token:" + keyPrefix + ":" + email;
        String value = redisTemplate.opsForValue().get(key);
        if (token.equals(value)) return true;
        return false;
    }

    @Override
    public boolean deleteVerificationToken(String email, String token, String keyPrefix) {
        String key = "verify:token:" + keyPrefix + ":" + email;
        return redisTemplate.delete(key);
    }
}
