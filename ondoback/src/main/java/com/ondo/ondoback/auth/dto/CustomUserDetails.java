package com.ondo.ondoback.auth.dto;

import com.ondo.ondoback.auth.domain.Auth;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.member.domain.MemberRole;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.ArrayList;
import java.util.Collection;

public class CustomUserDetails implements UserDetails {

    private final String password;
    private final String username;
    private final Long memberId;
    private final MemberRole role;
    private final Long authVersion;
    private final String memberName;

    private CustomUserDetails(Auth auth) {
        Member member = auth.getMember();
        this.password = auth.getPassword();
        this.username = member.getEmail();
        this.memberId = member.getId();
        this.role = member.getRole();
        this.authVersion = member.getAuthVersion();
        this.memberName = member.getUsername();
    }

    private CustomUserDetails(Member member) {
        this.password = null;
        this.username = member.getEmail();
        this.memberId = member.getId();
        this.role = member.getRole();
        this.authVersion = member.getAuthVersion();
        this.memberName = member.getUsername();
    }

    public static CustomUserDetails forLogin(Auth auth) {
        return new CustomUserDetails(auth);
    }

    public static CustomUserDetails forJwt(Member member) {
        return new CustomUserDetails(member);
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {

        Collection<GrantedAuthority> collection = new ArrayList<>();

        collection.add(new GrantedAuthority() {
            @Override
            public String getAuthority() {

                return role.toString();
            }
        });

        return collection;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return username;
    }

    public Long getMemberId() {
        return memberId;
    }

    public String getMemberName() {
        return memberName;
    }

    public MemberRole getMemberRole() {
        return role;
    }

    public Long getAuthVersion() {
        return authVersion;
    }
}
