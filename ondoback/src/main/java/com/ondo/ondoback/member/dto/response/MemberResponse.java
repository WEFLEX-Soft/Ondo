package com.ondo.ondoback.member.dto.response;

import com.ondo.ondoback.member.domain.Member;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MemberResponse {

    private Long memberId;
    private String email;
    private String username;
    private String phoneNumber;
    private String profileImageUrl;
    private String accountId;

    private MemberResponse(Long memberId, String email, String username, String phoneNumber, String profileImageUrl, String accountId) {
        this.memberId = memberId;
        this.email = email;
        this.username = username;
        this.phoneNumber = phoneNumber;
        this.profileImageUrl = profileImageUrl;
        this.accountId = accountId;
    }

    public static MemberResponse from(Member member) {
        return new MemberResponse(member.getId(), member.getEmail(), member.getUsername(), member.getPhoneNumber(), member.getProfileImageUrl(), member.getAccountId());
    }
}
