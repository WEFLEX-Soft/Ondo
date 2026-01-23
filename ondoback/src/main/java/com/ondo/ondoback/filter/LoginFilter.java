package com.ondo.ondoback.filter;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ondo.ondoback.common.constant.ApiPath;
import com.ondo.ondoback.common.constant.ExpiredTime;
import com.ondo.ondoback.common.util.CookieUtil;
import com.ondo.ondoback.common.util.JwtUtil;
import com.ondo.ondoback.common.util.ResponseUtil;
import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.dto.LoginRequestDto;
import com.ondo.ondoback.repository.RefreshTokenRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.io.IOException;
import java.util.Collection;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;

@Slf4j
public class LoginFilter extends UsernamePasswordAuthenticationFilter {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final RefreshTokenRepository refreshTokenRepository;

    public LoginFilter(AuthenticationManager authenticationManager, JwtUtil jwtUtil, RefreshTokenRepository refreshTokenRepository) {
        this.authenticationManager = authenticationManager;
        setFilterProcessesUrl(ApiPath.V1 + "/auth/login");

        this.jwtUtil = jwtUtil;
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @Override
    public Authentication attemptAuthentication(HttpServletRequest request, HttpServletResponse response) throws AuthenticationException {

        try {
            // 1. ObjectMapper를 사용하여 JSON 데이터를 DTO로 변환
            ObjectMapper objectMapper = new ObjectMapper();

            // request.getInputStream()에는 JSON 본문이 들어있음
            LoginRequestDto loginDto = objectMapper.readValue(request.getInputStream(), LoginRequestDto.class);

            // 2. DTO에서 ID와 PW 추출
            String username = loginDto.getUsername();
            String password = loginDto.getPassword();

            if (username == null) username = "";
            if (password == null) password = "";

            log.info("username: {}", username);
            log.info("password: {}", password);

            UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(username, password, null);

            return authenticationManager.authenticate(authToken);

        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    @Override
    protected void successfulAuthentication(HttpServletRequest request, HttpServletResponse response
            , FilterChain chain, Authentication authentication) throws IOException {

        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();

        Long memberId = customUserDetails.getMemberId();
        String username = customUserDetails.getUsername();
        String memberUsername = customUserDetails.getMemberUsername();

        Collection<? extends GrantedAuthority> authorities = authentication.getAuthorities();
        Iterator<? extends GrantedAuthority> iterator = authorities.iterator();
        GrantedAuthority auth = iterator.next();

        String role = auth.getAuthority();

        String access = jwtUtil.createAccessToken(memberId, username, memberUsername, role);
        String refresh = jwtUtil.createRefreshToken(memberId, username, memberUsername, role);
        refreshTokenRepository.save(memberId, jwtUtil.getIdentifier(refresh), refresh);

        makeSuccessResponse(response, access, refresh, memberId, username, memberUsername, role);
    }

    private void makeSuccessResponse(HttpServletResponse response, String access, String refresh, Long memberId, String username, String memberUsername, String role) throws IOException {
        response.setHeader("Authorization", "Bearer " + access);
        response.addCookie(CookieUtil.createCookie("refresh", refresh, ExpiredTime.COOKIE_REFRESH_MAX_AGE));
        response.setStatus(HttpStatus.OK.value());

        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        Map<String, Object> body = new HashMap<>();
        body.put("status", HttpStatus.OK.value());
        body.put("message", "Success Login");

        Map<String, Object> data = new HashMap<>();
        data.put("accessToken", access);
        data.put("refreshToken", refresh);
        data.put("memberId", memberId);
        data.put("email", username);
        data.put("memberUsername", memberUsername);
        data.put("role", role);

        body.put("data", data);
        new ObjectMapper().writeValue(response.getWriter(), body);
    }

    @Override
    protected void unsuccessfulAuthentication(HttpServletRequest request, HttpServletResponse response
            , AuthenticationException failed) throws IOException {

        ResponseUtil.setResponse(response, "Failed Login", HttpStatus.UNAUTHORIZED);
    }
}
