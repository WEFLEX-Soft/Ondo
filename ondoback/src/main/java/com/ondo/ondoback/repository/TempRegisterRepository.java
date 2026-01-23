package com.ondo.ondoback.repository;

import com.ondo.ondoback.dto.RedisMemberDto;

import java.util.Optional;

public interface TempRegisterRepository {

    void save(String code, RedisMemberDto memberDto);

    Optional<RedisMemberDto> consumeByCode(String code);
}
