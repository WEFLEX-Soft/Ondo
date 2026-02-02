package com.ondo.ondoback.auth.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.member.domain.Member;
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
    public static Auth of(Member member, AuthProvider provider, String providerId, String password) {
        return new Auth(member, provider, providerId, password);
    }

    public void changePassword(String password) {
        this.password = password;
    }


}
