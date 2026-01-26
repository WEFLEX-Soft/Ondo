package com.ondo.ondoback.service;

import com.aventrix.jnanoid.jnanoid.NanoIdUtils;
import com.ondo.ondoback.common.constant.ExpiredTime;
import com.ondo.ondoback.common.exception.DuplicateException;
import com.ondo.ondoback.common.exception.EmailVerfiyException;
import com.ondo.ondoback.common.exception.MemberStatusException;
import com.ondo.ondoback.common.exception.NotFoundMemberException;
import com.ondo.ondoback.domain.Auth;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.enums.AuthProvider;
import com.ondo.ondoback.domain.enums.MemberRole;
import com.ondo.ondoback.domain.enums.MemberStatus;
import com.ondo.ondoback.dto.request.EmailVerifyConfirmRequest;
import com.ondo.ondoback.dto.request.EmailVerifyRequest;
import com.ondo.ondoback.dto.request.RegisterRequest;
import com.ondo.ondoback.dto.request.ResetPasswordRequest;
import com.ondo.ondoback.dto.response.EmailVerifyConfirmResponse;
import com.ondo.ondoback.dto.response.MemberResponse;
import com.ondo.ondoback.dto.response.RegisterResponse;
import com.ondo.ondoback.repository.AuthRepository;
import com.ondo.ondoback.repository.EmailVerifyRepository;
import com.ondo.ondoback.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.security.SecureRandom;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicBoolean;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class MemberServiceImpl implements MemberService {

    private static final String REGISTER_KEY_PREFIX = "register";
    private static final String RESET_PASSWORD_KEY_PREFIX = "reset-password";

    private final EmailVerifyRepository emailVerifyRepository;
    private final AuthRepository authRepository;
    private final PasswordEncoder passwordEncoder;
    private final MailService mailService;
    private final TemplateEngine templateEngine;
    private final MemberRepository memberRepository;

    @Override
    public void sendVerificationCode(EmailVerifyRequest request, boolean isRegister) {
        String email = request.getEmail();

        String keyPrefix = null;
        AuthProvider authProvider = AuthProvider.LOCAL;

        if (isRegister) {
            keyPrefix = REGISTER_KEY_PREFIX;
            checkDuplicatedAuth(authProvider, email);
        } else {
            keyPrefix = RESET_PASSWORD_KEY_PREFIX;
            checkAuthInfo(authProvider, email);
        }
        validateMember(email);

        char[] availableChar = new char[]{'2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'};
        String code = NanoIdUtils.randomNanoId(new SecureRandom(), availableChar, 6);

        emailVerifyRepository.saveVerificationCode(email, code, keyPrefix);
        sendVerificationLink(email, code);
    }

    @Override
    public EmailVerifyConfirmResponse verifyEmail(EmailVerifyConfirmRequest request, boolean isRegister) {

        String keyPrefix = isRegister ? REGISTER_KEY_PREFIX : RESET_PASSWORD_KEY_PREFIX;
        String email = request.getEmail();
        if (!emailVerifyRepository.existsVerificationCode(email, request.getCode(), keyPrefix))
            throw new EmailVerfiyException("Verification code not found.");

        String token = NanoIdUtils.randomNanoId();
        emailVerifyRepository.saveVerificationToken(email, token, keyPrefix);

        return new EmailVerifyConfirmResponse(token);
    }

    @Override
    public RegisterResponse register(RegisterRequest request) {

        String email = request.getEmail();
        String username = "USER_" + NanoIdUtils.randomNanoId();
        AuthProvider authProvider = AuthProvider.LOCAL;
        String password = passwordEncoder.encode(request.getPassword());

        if (!emailVerifyRepository.existsVerificationToken(email, request.getToken(), REGISTER_KEY_PREFIX))
            throw new EmailVerfiyException("This email is not verified");

        checkDuplicatedAuth(authProvider, email);
        AtomicBoolean isAlready = new AtomicBoolean(true);
        Member connectedMember = validateMember(email)
                .orElseGet(() -> {
                    MemberRole role = MemberRole.ROLE_USER;
                    isAlready.set(false);
                    return memberRepository.save(Member.of(email, username, role));
                });

        authRepository.save(Auth.of(connectedMember, authProvider, email, password));
        return RegisterResponse.of(connectedMember, isAlready.get());
    }

    @Override
    public void resetPassword(ResetPasswordRequest request) {

        String email = request.getEmail();
        String password = passwordEncoder.encode(request.getPassword());

        if (!emailVerifyRepository.existsVerificationToken(email, request.getToken(), RESET_PASSWORD_KEY_PREFIX))
            throw new EmailVerfiyException("This email is not verified");

        Auth auth = authRepository.findByProviderId(email)
                .orElseThrow(() -> {
                    log.error("Not found account");
                    return new NotFoundMemberException("Not found member: " + email);
                });

        auth.changePassword(password);
    }

    private void checkDuplicatedAuth(AuthProvider authProvider, String email) {
        if (authRepository.existsByProviderAndProviderId(authProvider, email))
            throw new DuplicateException("email: " + email + " already exists.");
    }

    private void checkAuthInfo(AuthProvider authProvider, String email) {
        if (!authRepository.existsByProviderAndProviderId(authProvider, email))
            throw new NotFoundMemberException("Not found member: " + email);
    }

    private Optional<Member> validateMember(String email) {
        return memberRepository.findByEmail(email)
                .map(m -> {
                    if (m.getStatus() == MemberStatus.WITHDRAWN) {
                        log.error("This account has been withdrawn.");
                        throw new MemberStatusException("This account has been withdrawn.");
                    } else if (m.getStatus() == MemberStatus.BANNED) {
                        log.error("This account has been banned.");
                        throw new MemberStatusException("This account has been banned.");
                    }
                    return m;
                });
    }

    private void sendVerificationLink(String toEmail, String code) {
        String subject = "[ondo] 회원가입 이메일 인증 코드입니다.";

        Context context = new Context();
        context.setVariable("code", code);
        context.setVariable("expiredTime", ExpiredTime.EMAIL_VERIFY_AGE);
        String htmlContent = templateEngine.process("mail-auth", context);
        mailService.sendEmail(toEmail, subject, htmlContent);
    }

    @Override
    public MemberResponse getMemberInfo(Long memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new NotFoundMemberException("Not found member"));

        return MemberResponse.from(member);
    }
}
