package com.ondo.ondoback.member.repository;

import java.util.Optional;

public interface AuthVersionRepository {
    void saveAuthVersion(Long memberId, Long version);

    Optional<String> findAuthVersion(Long memberId);
}
