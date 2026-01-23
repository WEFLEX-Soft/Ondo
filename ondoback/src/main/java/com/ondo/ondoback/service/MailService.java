package com.ondo.ondoback.service;

public interface MailService {
    void sendEmail(String toEmail, String subject, String body);
}
