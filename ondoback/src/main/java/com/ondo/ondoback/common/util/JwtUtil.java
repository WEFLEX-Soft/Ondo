package com.ondo.ondoback.common.util;

import com.aventrix.jnanoid.jnanoid.NanoIdUtils;
import com.ondo.ondoback.common.constant.ExpiredTime;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtUtil {

    private SecretKey secretKey;

    public JwtUtil(@Value("${jwt.secret}") String secret) {
        this.secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), Jwts.SIG.HS256.key().build().getAlgorithm());
    }

    public Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String createAccessToken(Long id, String email, String username, String role) {
        long expiredMs = ExpiredTime.ACCESS_TOKEN_EXPIRED_TIME;

        return Jwts.builder()
                .claim("category", "access")
                .claim("id", id)
                .claim("email", email)
                .claim("username", username)
                .claim("role", role)
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + expiredMs))
                .signWith(secretKey)
                .compact();
    }

    public String createRefreshToken(Long id, String email, String username, String role) {
        long expiredMs = ExpiredTime.REFRESH_TOKEN_EXPIRED_TIME;
        String identifier = NanoIdUtils.randomNanoId();

        return Jwts.builder()
                .claim("category", "refresh")
                .claim("identifier", identifier)
                .claim("id", id)
                .claim("email", email)
                .claim("username", username)
                .claim("role", role)
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + expiredMs))
                .signWith(secretKey)
                .compact();
    }

    public String getIdentifier(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .get("identifier", String.class);
    }
}
