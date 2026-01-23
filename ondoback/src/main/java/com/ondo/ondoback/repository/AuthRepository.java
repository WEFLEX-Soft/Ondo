package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.Auth;
import com.ondo.ondoback.domain.enums.AuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AuthRepository extends JpaRepository<Auth, Long> {
    boolean existsByProviderAndProviderId(AuthProvider provider, String providerId);

    Optional<Auth> findByProviderId(String providerId);
}
