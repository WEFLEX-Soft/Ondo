package com.ondo.ondoback.member.dto.response;


import com.ondo.ondoback.member.domain.MemberRole;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MemberRoleResponse {

    private MemberRole role;

    public static MemberRoleResponse of(MemberRole role) {
        return new MemberRoleResponse(role);
    }
}
