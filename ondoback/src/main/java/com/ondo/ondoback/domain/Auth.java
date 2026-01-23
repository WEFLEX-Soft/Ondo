package com.ondo.ondoback.domain;

import com.ondo.ondoback.domain.enums.AuthProvider;
import com.ondo.ondoback.dto.RedisMemberDto;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "auth", uniqueConstraints = {
        @UniqueConstraint(name = "uq_auth_provider_id", columnNames = {"provider", "provider_id"})
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Auth extends BaseTimeEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AuthProvider provider;

    // [핵심]
    // Social Login -> 소셜 식별값 (sub)
    // Local Login  -> 이메일 (로그인 ID)
    @Column(nullable = false, length = 100)
    private String providerId;

    // Local Login일 때만 인코딩된 패스워드 저장 (Social은 null)
    @Column(length = 255)
    private String password;

    // 생성자 (Private)
    private Auth(Member member, AuthProvider provider, String providerId, String password) {
        this.member = member;
        this.provider = provider;
        this.providerId = providerId;
        this.password = password;
    }

    private Auth(Member member) {
        this.member = member;
    }

    // --- 정적 팩토리 메소드 ---
    public static Auth of(Member member, RedisMemberDto memberDto) {
        return new Auth(member, memberDto.getAuthProvider(), memberDto.getEmail(), memberDto.getPassword());
    }

    public static Auth jwtOf(Member member) {
        return new Auth(member);
    }


}
