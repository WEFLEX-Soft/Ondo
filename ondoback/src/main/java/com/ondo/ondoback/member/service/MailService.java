package com.ondo.ondoback.member.service;

public interface MailService {
    void sendEmail(String toEmail, String subject, String body);
}
