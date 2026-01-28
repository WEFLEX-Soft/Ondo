package com.ondo.ondoback.service;

import com.aventrix.jnanoid.jnanoid.NanoIdUtils;
import com.ondo.ondoback.common.constant.ExpiredTime;
import com.ondo.ondoback.common.exception.*;
import com.ondo.ondoback.common.util.JwtUtil;
import com.ondo.ondoback.domain.Auth;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.enums.AuthProvider;
import com.ondo.ondoback.domain.enums.MemberRole;
import com.ondo.ondoback.domain.enums.MemberStatus;
import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.dto.request.*;
import com.ondo.ondoback.dto.response.*;
import com.ondo.ondoback.repository.AuthRepository;
import com.ondo.ondoback.repository.EmailVerifyRepository;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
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

    private final RefreshTokenRepository refreshTokenRepository;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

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
        String username = request.getUsername();
        AuthProvider authProvider = AuthProvider.LOCAL;
        String password = passwordEncoder.encode(request.getPassword());
        String role = request.getRole();

        if (!emailVerifyRepository.existsVerificationToken(email, request.getToken(), REGISTER_KEY_PREFIX))
            throw new EmailVerfiyException("This email is not verified");

        checkDuplicatedAuth(authProvider, email);
        AtomicBoolean isAlready = new AtomicBoolean(true);
        Member connectedMember = validateMember(email)
                .orElseGet(() -> {
                    String accountId = NanoIdUtils.randomNanoId();
                    isAlready.set(false);
                    return memberRepository.save(Member.of(accountId, email, username, MemberRole.valueOf(role)));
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

        Long memberId = auth.getMember().getId();
        auth.changePassword(password);
        refreshTokenRepository.deleteRefreshTokenByMemberId(memberId);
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

    @Override
    public ModifyUsernameResponse modifyUsername(Long memberId, ModifyUsernameRequest request) {
        String newName = request.getUsername();
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new NotFoundMemberException("Not found member"));

        member.setUsername(newName);
        return new ModifyUsernameResponse(member.getUsername());
    }

    @Override
    public ModifyPasswordResponse modifyPassword(CustomUserDetails userDetails, ModifyPasswordRequest request) {

        Long memberId = userDetails.getMemberId();
        String email = userDetails.getUsername();

        Auth auth = authRepository.findByProviderId(email)
                .orElseThrow(() -> new NotFoundMemberException("Not found member"));

        String password = request.getPassword();

        if (!passwordEncoder.matches(password, auth.getPassword()))
            throw new UnauthorizedException("Passwords do not match");

        String newPassword = passwordEncoder.encode(request.getNewPassword());
        auth.changePassword(newPassword);
        refreshTokenRepository.deleteRefreshTokenByMemberId(memberId);

        String role = auth.getMember().getRole().toString();

        log.info("role: {}", role);

        String access = jwtUtil.createAccessToken(memberId, email, role);
        String refresh = jwtUtil.createRefreshToken(memberId, email, role);
        refreshTokenRepository.save(memberId, jwtUtil.getIdentifier(refresh), refresh);

        return ModifyPasswordResponse.of(access, refresh, "Complete change password");
    }
}
