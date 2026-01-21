package com.ondo.ondoback.config;

<<<<<<< HEAD
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
=======
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
>>>>>>> f3948932a6dcb57d40d1776d9057f51d108cd658
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
<<<<<<< HEAD
import org.springframework.security.crypto.password.PasswordEncoder;
=======
>>>>>>> f3948932a6dcb57d40d1776d9057f51d108cd658
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
<<<<<<< HEAD
@EnableMethodSecurity(prePostEnabled = true) // 기존 EnableGlobalMethodSecurity 대체
public class SecurityConfig {


   @Autowired
   private PasswordEncoder passwordEncoder;

  //  @Bean
  //  public DaoAuthenticationProvider authenticationProvider() {
  //      DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
  //      provider.setPasswordEncoder(passwordEncoder);
  //      provider.setUserDetailsService(ssafyUserDetailService);
  //      return provider;
  //  }

   // 기존 WebSecurityConfigurerAdapter#authenticationManager() 대체
   @Bean
   public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
       return config.getAuthenticationManager();
   }

   @Bean
   public SecurityFilterChain securityFilterChain(HttpSecurity http, AuthenticationManager authenticationManager) throws Exception {

       http
               .httpBasic(AbstractHttpConfigurer::disable)
               .csrf(AbstractHttpConfigurer::disable)
               .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
              //  .authenticationProvider(authenticationProvider())

               // JWT 필터 등록: 보통 UsernamePasswordAuthenticationFilter 이전에 둠
              //  .addFilterBefore(
              //          new JwtAuthenticationFilter(authenticationManager, userService),
              //          UsernamePasswordAuthenticationFilter.class
              //  )

               .authorizeHttpRequests(auth -> auth
                       // Swagger / OpenAPI
                       .requestMatchers(
                               "/swagger-ui/**",
                               "/swagger-resources/**",
                               "/v2/api-docs",
                               "/v3/api-docs/**",
                               "/configuration/ui",
                               "/configuration/security"
                       ).permitAll()

                       // GET 인증 필요
                       .requestMatchers(
                               HttpMethod.GET,
                               "/api/v1/users/me",
                               "/api/v1/conferences/*",
                               "/api/v1/conference-categories",
                               "/api/v1/histories"
                       ).permitAll()

                       // POST 인증 필요
                       .requestMatchers(
                               HttpMethod.POST,
                               "/api/v1/conferences"
                       ).permitAll()

                       // PATCH 인증 필요
                       .requestMatchers(
                               HttpMethod.PATCH,
                               "/api/v1/users/*",
                               "/api/v1/conferences/*"
                       ).permitAll()

                       // DELETE 인증 필요
                       .requestMatchers(
                               HttpMethod.DELETE,
                               "/api/v1/users/*"
                       ).permitAll()

                       .anyRequest().permitAll()
               )
               .cors(Customizer.withDefaults());

       return http.build();
   }
=======
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .httpBasic(AbstractHttpConfigurer::disable)
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(auth -> auth
                        // Swagger / OpenAPI
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-resources/**",
                                "/v2/api-docs",
                                "/v3/api-docs/**",
                                "/configuration/ui",
                                "/configuration/security"
                        ).permitAll()

                        // LiveKit/WebRTC 엔드포인트 허용
                        .requestMatchers("/api/token", "/api/livekit/webhook", "/api/meeting/**").permitAll()

                        // 나머지 모두 허용 (개발 단계)
                        .anyRequest().permitAll()
                )
                .cors(Customizer.withDefaults());

        return http.build();
    }
>>>>>>> f3948932a6dcb57d40d1776d9057f51d108cd658
}
