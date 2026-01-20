package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.Auth;
import com.ondo.ondoback.domain.enums.AuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuthRepository extends JpaRepository<Auth, Long> {
    boolean existsByProviderAndProviderId(AuthProvider provider, String providerId);
}
