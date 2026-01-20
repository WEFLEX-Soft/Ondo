package com.ondo.ondoback.repository;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ondo.ondoback.dto.RedisMemberDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Slf4j
@Repository
@RequiredArgsConstructor
public class TempRegisterRepositoryRedis implements TempRegisterRepository {

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    @Override
    public void save(String code, RedisMemberDto memberDto) {
        String memberDataJson = null;
        try {
            memberDataJson = objectMapper.writeValueAsString(memberDto);
        } catch (JsonProcessingException e) {
            log.error("Redis Error", e);
            throw new RuntimeException("JSON 에러", e);
        }

        String key = "register:verify:" + code;
        redisTemplate.opsForValue().set(key, memberDataJson, 3, TimeUnit.MINUTES);
    }

    @Override
    public Optional<RedisMemberDto> findByCode(String code) {
        String key = "register:verify:" + code;
        String value = redisTemplate.opsForValue().getAndDelete(key);

        if (value == null)
            return Optional.empty();

        try {
            RedisMemberDto memberDto = objectMapper.readValue(value, RedisMemberDto.class);
            return Optional.of(memberDto);
        } catch (Exception e) {
            log.error("Redis Error", e);
            throw new RuntimeException("JSON 에러", e);
        }
    }
}
