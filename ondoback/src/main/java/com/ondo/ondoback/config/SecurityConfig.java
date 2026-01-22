package com.ondo.ondoback.config;
//
//import com.common.demo.api.service.UserService;
//import com.common.demo.common.auth.JwtAuthenticationFilter;
//import com.common.demo.common.auth.SsafyUserDetailService;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.http.HttpMethod;
//import org.springframework.security.authentication.AuthenticationManager;
//import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
//import org.springframework.security.config.Customizer;
//import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
//import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
//import org.springframework.security.config.annotation.web.builders.HttpSecurity;
//import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
//import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
//import org.springframework.security.config.http.SessionCreationPolicy;
//import org.springframework.security.crypto.password.PasswordEncoder;
//import org.springframework.security.web.SecurityFilterChain;
//import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
//
//
//@Configuration
//@EnableWebSecurity
//@EnableMethodSecurity(prePostEnabled = true) // 기존 EnableGlobalMethodSecurity 대체
//public class SecurityConfig {
//
//    @Autowired
//    private SsafyUserDetailService ssafyUserDetailService;
//
//    @Autowired
//    private UserService userService;
//
//    @Autowired
//    private PasswordEncoder passwordEncoder;
//
//    @Bean
//    public DaoAuthenticationProvider authenticationProvider() {
//        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
//        provider.setPasswordEncoder(passwordEncoder);
//        provider.setUserDetailsService(ssafyUserDetailService);
//        return provider;
//    }
//
//    // 기존 WebSecurityConfigurerAdapter#authenticationManager() 대체
//    @Bean
//    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
//        return config.getAuthenticationManager();
//    }
//
//    @Bean
//    public SecurityFilterChain securityFilterChain(HttpSecurity http, AuthenticationManager authenticationManager) throws Exception {
//
//        http
//                .httpBasic(AbstractHttpConfigurer::disable)
//                .csrf(AbstractHttpConfigurer::disable)
//                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
//                .authenticationProvider(authenticationProvider())
//
//                // JWT 필터 등록: 보통 UsernamePasswordAuthenticationFilter 이전에 둠
//                .addFilterBefore(
//                        new JwtAuthenticationFilter(authenticationManager, userService),
//                        UsernamePasswordAuthenticationFilter.class
//                )
//
//                .authorizeHttpRequests(auth -> auth
//                        // Swagger / OpenAPI
//                        .requestMatchers(
//                                "/swagger-ui/**",
//                                "/swagger-resources/**",
//                                "/v2/api-docs",
//                                "/v3/api-docs/**",
//                                "/configuration/ui",
//                                "/configuration/security"
//                        ).permitAll()
//
//                        // GET 인증 필요
//                        .requestMatchers(
//                                HttpMethod.GET,
//                                "/api/v1/users/me",
//                                "/api/v1/conferences/*",
//                                "/api/v1/conference-categories",
//                                "/api/v1/histories"
//                        ).authenticated()
//
//                        // POST 인증 필요
//                        .requestMatchers(
//                                HttpMethod.POST,
//                                "/api/v1/conferences"
//                        ).authenticated()
//
//                        // PATCH 인증 필요
//                        .requestMatchers(
//                                HttpMethod.PATCH,
//                                "/api/v1/users/*",
//                                "/api/v1/conferences/*"
//                        ).authenticated()
//
//                        // DELETE 인증 필요
//                        .requestMatchers(
//                                HttpMethod.DELETE,
//                                "/api/v1/users/*"
//                        ).authenticated()
//
//                        .anyRequest().permitAll()
//                )
//                .cors(Customizer.withDefaults());
//
//        return http.build();
//    }
//}


import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
                .csrf((auth) -> auth.disable())
                .formLogin((auth) -> auth.disable())
                .httpBasic((auth) -> auth.disable());

        //경로별 인가 작업
        http
                .authorizeHttpRequests((auth) -> auth
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/login", "/", "/api/v1/members/**").permitAll()
                        .requestMatchers("/api/v1/**").permitAll()
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/v3/api-docs/**",
                                "/swagger-ui.html",
                                "/webjars/**"
                        ).permitAll()
                        .anyRequest().authenticated());

        //세션 설정
        http
                .sessionManagement((session) -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        return http.build();
    }
}