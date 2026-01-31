package com.ondo.ondoback.config;

import com.ondo.ondoback.common.constant.ApiPath;
import com.ondo.ondoback.common.util.JwtUtil;
import com.ondo.ondoback.domain.enums.MemberRole;
import com.ondo.ondoback.filter.JwtFilter;
import com.ondo.ondoback.repository.AccessTokenRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import java.util.Collections;
import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtUtil jwtUtil;
    private final AccessTokenRepository accessTokenRepository;

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {

        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
                .cors(cors -> cors
                        .configurationSource(new CorsConfigurationSource() {
                            @Override
                            public CorsConfiguration getCorsConfiguration(HttpServletRequest request) {

                                CorsConfiguration configuration = new CorsConfiguration();

                                configuration.setAllowedOrigins(List.of(
                                        "http://localhost:3000",
                                        "http://localhost:5173",
                                        "http://localhost:8080",
                                        "https://i14a604.p.ssafy.io",
                                        "http://i14a604.p.ssafy.io:8888" // 나중에 제거
                                ));
                                configuration.setAllowedMethods(Collections.singletonList("*"));
                                configuration.setAllowCredentials(true);
                                configuration.setAllowedHeaders(Collections.singletonList("*"));
                                configuration.setMaxAge(3600L);

                                configuration.setExposedHeaders(Collections.singletonList("Authorization"));

                                return configuration;
                            }
                        }));

        http
                .csrf((auth) -> auth.disable())
                .formLogin((auth) -> auth.disable())
                .httpBasic((auth) -> auth.disable());

        //경로별 인가 작업
        http
                .authorizeHttpRequests((auth) -> auth
                        //test 경로 (삭제해야함)
                        .requestMatchers("/test/**").permitAll()
                        .requestMatchers(ApiPath.V1, ApiPath.V1 + "/auth/**"
                                , ApiPath.V1 + "/members/email-verifications/**"
                                , ApiPath.V1 + "/members"
                                , ApiPath.V1 + "/members/password-resets"
                        ).permitAll()
                        .requestMatchers("/api/livekit/webhook").permitAll()  // LiveKit 웹훅은 인증 없이 허용
                        .requestMatchers("/api/meeting/**", "/api/meeting-content/**").permitAll()  // 테스트용 - 나중에 삭제
                        .requestMatchers("/actuator/health").permitAll()
                        .requestMatchers("/error").permitAll()
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/v3/api-docs/**",
                                "/swagger-ui.html",
                                "/webjars/**"
                        ).permitAll()
                        .requestMatchers("/api/v1/ocr/**").permitAll()
                        .requestMatchers(ApiPath.V1 + "/familyRelation").hasAuthority(MemberRole.ROLE_PARENT.name())
                        .requestMatchers(ApiPath.V1 + "/schedule/**")
                        .hasAnyAuthority(
                                MemberRole.ROLE_PARENT.name(),
                                MemberRole.ROLE_TEACHER.name()
                        )

                        .anyRequest().authenticated());

        http
                .addFilterBefore(new JwtFilter(jwtUtil, accessTokenRepository), UsernamePasswordAuthenticationFilter.class);

        //세션 설정
        http
                .sessionManagement((session) -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        return http.build();
    }
}