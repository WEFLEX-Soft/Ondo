package com.ondo.ondoback.service;

import com.aventrix.jnanoid.jnanoid.NanoIdUtils;
import com.ondo.ondoback.common.exception.DuplicateException;
import com.ondo.ondoback.common.exception.MemberStatusException;
import com.ondo.ondoback.common.exception.TokenException;
import com.ondo.ondoback.domain.Auth;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.enums.AuthProvider;
import com.ondo.ondoback.domain.enums.MemberRole;
import com.ondo.ondoback.domain.enums.MemberStatus;
import com.ondo.ondoback.dto.RedisMemberDto;
import com.ondo.ondoback.dto.RegisterRequest;
import com.ondo.ondoback.dto.RegisterSuccessResponse;
import com.ondo.ondoback.repository.AuthRepository;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.TempRegisterRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.Optional;
import java.util.concurrent.atomic.AtomicBoolean;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class MemberServiceImpl implements MemberService {

    private final AuthRepository authRepository;
    private final PasswordEncoder passwordEncoder;
    private final TempRegisterRepository tempRegisterRepository;
    private final JavaMailSender javaMailSender;
    private final TemplateEngine templateEngine;
    private final MemberRepository memberRepository;

    @Override
    public void tempRegister(RegisterRequest request) {
        log.info("request {}", request);

        AuthProvider authProvider = AuthProvider.LOCAL;
        checkDuplicatedAuth(authProvider, request.getEmail());
        validateMember(request.getEmail());

        request.setPassword(passwordEncoder.encode(request.getPassword()));

        String code = NanoIdUtils.randomNanoId();
        String username = "USER_" + NanoIdUtils.randomNanoId();
        RedisMemberDto memberDto = RedisMemberDto.of(request, username, authProvider);
        tempRegisterRepository.save(code, memberDto);

        // email 인증 요청
        /** Link 는 상황봐서 수정해야함 */
        String link = "http://localhost:8080/api/v1/members/verify?token=" + code;
        sendVerificationLink(request.getEmail(), link);

    }

    private void checkDuplicatedAuth(AuthProvider authProvider, String email) {
        if (authRepository.existsByProviderAndProviderId(authProvider, email))
            throw new DuplicateException("email: " + email + " already exists.");
    }

    private Optional<Member> validateMember(String email) {
        return memberRepository.findByEmail(email)
                .map(m -> {
                    if (m.getStatus() == MemberStatus.WITHDRAWN)
                        throw new MemberStatusException("이미 탈퇴한 회원입니다.");
                    else if (m.getStatus() == MemberStatus.BANNED)
                        throw new MemberStatusException("정지당한 회원입니다.");
                    return m;
                });
    }

    private void sendEmail(String toEmail, String subject, String body) {

        MimeMessage mimeMessage = javaMailSender.createMimeMessage();

        try {
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, false, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(body, true);

            javaMailSender.send(mimeMessage);
            log.info("Email sent to: {}", toEmail);

        } catch (MessagingException e) {
            log.error("Failed to send email", e);
            throw new RuntimeException("이메일 발송에 실패했습니다.");
        }
    }

    private void sendVerificationLink(String toEmail, String link) {
        String subject = "[ondo] 회원가입 인증을 완료해주세요.";

        Context context = new Context();
        context.setVariable("link", link);
        String htmlContent = templateEngine.process("mail-auth", context);
        sendEmail(toEmail, subject, htmlContent);
    }

    @Override
    public RegisterSuccessResponse register(String token) {
        RedisMemberDto memberDto = tempRegisterRepository.findByCode(token)
                .orElseThrow(() -> new TokenException("토큰 값이 유효하지 않습니다."));

        String email = memberDto.getEmail();
        String username = memberDto.getUsername();
        checkDuplicatedAuth(memberDto.getAuthProvider(), email);

        AtomicBoolean isAlready = new AtomicBoolean(true);
        Member connectedMember = validateMember(email)
                .orElseGet(() -> {
                    MemberRole role = MemberRole.ROLE_USER;
                    isAlready.set(false);
                    return memberRepository.save(Member.of(email, username, role));
                });

        authRepository.save(Auth.of(connectedMember, memberDto));
        return RegisterSuccessResponse.of(connectedMember, isAlready.get());
    }
}
