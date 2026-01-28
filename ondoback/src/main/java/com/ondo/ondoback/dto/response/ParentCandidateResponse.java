package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Member;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ParentCandidateResponse {
    private Long memberId;
    private String username;

    public static ParentCandidateResponse from(Member m) {
        return new ParentCandidateResponse(m.getId(), m.getUsername());
    }
}
