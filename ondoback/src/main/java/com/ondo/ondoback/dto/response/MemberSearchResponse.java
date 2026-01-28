package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Member;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class MemberSearchResponse {
    private Long memberId;
    private String username;
    private String email;

    public static MemberSearchResponse from(Member m) {
        return new MemberSearchResponse(m.getId(), m.getUsername(), m.getEmail());
    }
}
