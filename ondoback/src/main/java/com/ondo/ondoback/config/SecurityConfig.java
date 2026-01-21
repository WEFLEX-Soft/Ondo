package com.ondo.ondoback.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    // AuthenticationManager는 다른 곳에서 주입받아 쓸 수 있으므로 빈 등록 유지
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                // 1. CSRF 보안 끄기 (POST 요청 등이 막히지 않게 필수)
                .csrf(AbstractHttpConfigurer::disable)

                // 2. HTTP Basic 인증 및 폼 로그인 끄기 (브라우저 기본 팝업 뜨는 것 방지)
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)

                // 3. 세션 관리 상태 없음 설정 (REST API 권장)
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // 4. CORS 설정 (프론트엔드 localhost:5173 연결 허용)
                .cors(Customizer.withDefaults())

                // 5. ★★★ 모든 요청 허용 (핵심) ★★★
                .authorizeHttpRequests(auth -> auth
                        // 특정 경로 명시할 필요 없이 모든 요청(anyRequest)을 다 허용(permitAll)
                        .anyRequest().permitAll()
                );

        return http.build();
    }
}