package com.ondo.ondoback.dto;

import com.ondo.ondoback.domain.Auth;
import com.ondo.ondoback.domain.Member;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.ArrayList;
import java.util.Collection;

public class CustomUserDetails implements UserDetails {

    private final Member member;
    private final String password;
    private final String username;
    private final Long memberId;
    private final String memberUsername;

    private CustomUserDetails(Auth auth) {
        this.member = auth.getMember();
        this.password = auth.getPassword();
        this.username = member.getEmail();
        this.memberId = member.getId();
        this.memberUsername = member.getUsername();
    }

    private CustomUserDetails(Member member) {
        this.member = member;
        this.password = null;
        this.username = member.getEmail();
        this.memberId = member.getId();
        this.memberUsername = member.getUsername();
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

                return member.getRole().toString();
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

    public String getMemberUsername() {
        return memberUsername;
    }
}
