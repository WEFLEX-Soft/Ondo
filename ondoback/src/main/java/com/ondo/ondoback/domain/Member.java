package com.ondo.ondoback.domain;

import com.ondo.ondoback.domain.enums.MemberRole;
import com.ondo.ondoback.domain.enums.MemberStatus;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Getter
@Table(name = "member")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Member extends BaseTimeEntity {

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

    private Member(String email, String username, MemberRole role) {
        this.email = email;
        this.username = username;
        this.role = role;
        this.status = MemberStatus.ACTIVE;
    }

    private Member(Long id, String email, String username, MemberRole role) {
        this.setId(id);
        this.email = email;
        this.username = username;
        this.role = role;
    }

    // 정적 팩토리 메소드로 실제 객체 생성
    public static Member of(String email, String username, MemberRole role) {
        return new Member(email, username, role);
    }

    public static Member jwtOf(Long id, String email, String username, String role) {
        return new Member(id, email, username, MemberRole.valueOf(role));
    }
}
