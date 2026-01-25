package com.ondo.ondoback.repository;

public interface EmailVerifyRepository {

    void saveVerificationCode(String email, String code);

    boolean existsVerificationCode(String email, String code);

    void saveVerificationToken(String email, String token);

    boolean existsVerificationToken(String email, String token);
}
