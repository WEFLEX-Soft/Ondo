package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Member;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RegisterSuccessResponse {

    private Long id;
    private String email;
    private boolean isAlready;

    private RegisterSuccessResponse(Long id, String email, boolean isAlready) {
        this.id = id;
        this.email = email;
        this.isAlready = isAlready;
    }

    public static RegisterSuccessResponse of(Member member, boolean isAlready) {
        return new RegisterSuccessResponse(member.getId(), member.getEmail(), isAlready);
    }
}
