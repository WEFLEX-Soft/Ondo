package com.ondo.ondoback.member.repository;

public interface EmailVerifyRepository {

    void saveVerificationCode(String email, String code, String keyPrefix);

    boolean existsVerificationCode(String email, String code, String keyPrefix);

    void saveVerificationToken(String email, String token, String keyPrefix);

    boolean existsVerificationToken(String email, String token, String keyPrefix);

    boolean deleteVerificationToken(String email, String token, String keyPrefix);
}
