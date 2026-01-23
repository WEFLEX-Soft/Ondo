package com.ondo.ondoback.filter;

import com.ondo.ondoback.common.constant.CommonErrorMessage;
import com.ondo.ondoback.common.util.JwtUtil;
import com.ondo.ondoback.common.util.ResponseUtil;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.repository.AccessTokenRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final AccessTokenRepository accessTokenRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {

        String authorization = request.getHeader("Authorization");

        if (authorization == null || !authorization.startsWith("Bearer ")) {
            log.info(CommonErrorMessage.notFoundAccessToken);
            filterChain.doFilter(request, response);
            return;
        }

        String accessToken = authorization.split(" ")[1];

        Claims claims = null;
        try {
            if (accessTokenRepository.existsAccessToken(accessToken)) {
                log.error("The provided access token is on the blacklist.");
                throw new JwtException("The provided access token is on the blacklist.");
            }
            claims = jwtUtil.extractAllClaims(accessToken);

        } catch (ExpiredJwtException e) {
            log.error(CommonErrorMessage.accessTokenExpired);
            ResponseUtil.setResponse(response, CommonErrorMessage.accessTokenExpired, HttpStatus.UNAUTHORIZED);
            return;

        } catch (JwtException e) {
            log.error(CommonErrorMessage.invalidAccessToken);
            ResponseUtil.setResponse(response, CommonErrorMessage.invalidAccessToken, HttpStatus.UNAUTHORIZED);
            return;
        }

        String category = claims.get("category", String.class);
        if (!category.equals("access")) {
            log.error(CommonErrorMessage.notAccessToken);
            ResponseUtil.setResponse(response, CommonErrorMessage.notAccessToken, HttpStatus.UNAUTHORIZED);
            return;
        }

        Long memberId = claims.get("id", Long.class);
        String email = claims.get("email", String.class);
        String role = claims.get("role", String.class);
        String memberUsername = claims.get("username", String.class);

        Member member = Member.jwtOf(memberId, email, memberUsername, role);
        CustomUserDetails customUserDetails = CustomUserDetails.forJwt(member);
        Authentication authToken = new UsernamePasswordAuthenticationToken(customUserDetails, null, customUserDetails.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(authToken);

        filterChain.doFilter(request, response);
    }
}
