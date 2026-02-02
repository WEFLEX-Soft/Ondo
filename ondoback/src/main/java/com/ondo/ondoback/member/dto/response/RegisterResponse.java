package com.ondo.ondoback.member.dto.response;

import com.ondo.ondoback.member.domain.Member;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RegisterResponse {

    private Long id;
    private String email;
    private boolean isAlready;

    private RegisterResponse(Long id, String email, boolean isAlready) {
        this.id = id;
        this.email = email;
        this.isAlready = isAlready;
    }

    public static RegisterResponse of(Member member, boolean isAlready) {
        return new RegisterResponse(member.getId(), member.getEmail(), isAlready);
    }
}
