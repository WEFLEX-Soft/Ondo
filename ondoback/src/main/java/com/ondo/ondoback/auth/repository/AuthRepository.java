package com.ondo.ondoback.auth.repository;

import com.ondo.ondoback.auth.domain.Auth;
import com.ondo.ondoback.auth.domain.AuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AuthRepository extends JpaRepository<Auth, Long> {
    boolean existsByProviderAndProviderId(AuthProvider provider, String providerId);

    Optional<Auth> findByProviderId(String providerId);
}
