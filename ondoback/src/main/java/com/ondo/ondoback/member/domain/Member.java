package com.ondo.ondoback.member.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@Table(name = "member")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Member extends BaseTimeEntity {

    @Column(unique = true, nullable = false, length = 50)
    private String accountId;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false, length = 50)
    private String username;

    @Column(length = 20)
    private String phoneNumber;

    @Column(length = 512)
    private String profileImageUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MemberRole role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MemberStatus status;

    private LocalDateTime deletedAt;

    @Column(nullable = false)
    private Long authVersion;

    private Member(String accountId, String email, String username, MemberRole role) {
        this.accountId = accountId;
        this.email = email;
        this.username = username;
        this.role = role;
        this.status = MemberStatus.ACTIVE;
        this.authVersion = 1L;
    }

    private Member(Long id, String email, MemberRole role, Long authVersion) {
        this.setId(id);
        this.email = email;
        this.role = role;
        this.authVersion = authVersion;
    }

    // 정적 팩토리 메소드로 실제 객체 생성
    public static Member of(String accountId, String email, String username, MemberRole role) {
        return new Member(accountId, email, username, role);
    }

    public static Member jwtOf(Long id, String email, String role, Long authVersion) {
        return new Member(id, email, MemberRole.valueOf(role), authVersion);
    }

    public Long updateAuthVersion() {
        this.authVersion += 1;
        return authVersion;
    }

    public Long softDelete() {
        this.authVersion += 1;
        this.deletedAt = LocalDateTime.now();
        this.status = MemberStatus.WITHDRAWN;
        return authVersion;
    }
}
