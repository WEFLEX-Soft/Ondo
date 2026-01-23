package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.Auth;
import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.repository.AuthRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final AuthRepository authRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

        Auth auth = authRepository.findByProviderId(username)
                .orElseThrow(() -> {
                    log.error("Not found account");
                    return new UsernameNotFoundException("Not found account");
                });

        if (auth.getMember() == null) {
            log.error("Not found member");
            throw new UsernameNotFoundException("Not found member");
        }

        return CustomUserDetails.forLogin(auth);

    }
}
