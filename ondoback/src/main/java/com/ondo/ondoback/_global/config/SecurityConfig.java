package com.ondo.ondoback._global.config;

import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback.auth.jwt.JwtFilter;
import com.ondo.ondoback.auth.jwt.JwtUtil;
import com.ondo.ondoback.auth.repository.AccessTokenRepository;
import com.ondo.ondoback.member.domain.MemberRole;
import com.ondo.ondoback.member.repository.AuthVersionRepository;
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
    private final AuthVersionRepository authVersionRepository;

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
                        .requestMatchers(ApiPath.PATH, ApiPath.PATH + "/auth/**"
                                , ApiPath.PATH + "/members/email-verifications/**"
                                , ApiPath.PATH + "/members"
                                , ApiPath.PATH + "/members/reset-password"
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
                        .requestMatchers(ApiPath.PATH + "/schedule/**")
                        .hasAnyAuthority(
                                MemberRole.ROLE_PARENT.name(),
                                MemberRole.ROLE_TEACHER.name()
                        )
                        .requestMatchers(
                                ApiPath.PATH + "/students/me/**",
                                ApiPath.PATH + "/diaries/me/**",
                                ApiPath.PATH + "/dashboard/student/**"
                        ).hasAuthority(MemberRole.ROLE_STUDENT.name())
                        .requestMatchers(
                                ApiPath.PATH + "/familyRelation",
                                ApiPath.PATH + "/dashboard/parent/**",
                                ApiPath.PATH + "/notices/parent/**",
                                ApiPath.PATH + "/class-schedules/parent/**"
                        ).hasAuthority(MemberRole.ROLE_PARENT.name())
                        .requestMatchers(
                                ApiPath.PATH + "/classrooms/**",
                                ApiPath.PATH + "/students/**",
                                ApiPath.PATH + "/diaries/**",
                                ApiPath.PATH + "/dashboard/teacher/**",
                                ApiPath.PATH + "/obsLog/**",
                                ApiPath.PATH + "/notices/**",
                                ApiPath.PATH + "/class-schedules/**"
                        ).hasAuthority(MemberRole.ROLE_TEACHER.name())
                        .anyRequest().authenticated());

        http
                .addFilterBefore(new JwtFilter(jwtUtil, accessTokenRepository, authVersionRepository), UsernamePasswordAuthenticationFilter.class);

        //세션 설정
        http
                .sessionManagement((session) -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        return http.build();
    }
}