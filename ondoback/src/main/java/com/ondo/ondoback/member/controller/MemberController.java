package com.ondo.ondoback.member.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback._global.common.constant.ExpiredTime;
import com.ondo.ondoback._global.common.util.CookieUtil;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.member.domain.MemberRole;
import com.ondo.ondoback.member.dto.request.DeleteMemberRequest;
import com.ondo.ondoback.member.dto.request.ModifyPasswordRequest;
import com.ondo.ondoback.member.dto.request.ModifyUsernameRequest;
import com.ondo.ondoback.member.dto.response.MemberResponse;
import com.ondo.ondoback.member.dto.response.MemberRoleResponse;
import com.ondo.ondoback.member.dto.response.ModifyPasswordResponse;
import com.ondo.ondoback.member.dto.response.ModifyUsernameResponse;
import com.ondo.ondoback.member.service.MemberService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Member", description = "유저 관련 API")
@Slf4j
@RestController
@RequestMapping(ApiPath.PATH + "/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @GetMapping("/me")
    public ApiResponse<MemberResponse> getMyInfo(@AuthenticationPrincipal CustomUserDetails userDetails) {

        Long memberId = userDetails.getMemberId();
        MemberResponse memberResponse = memberService.getMemberInfo(memberId);
        return ApiResponse.ok(memberResponse);
    }

    @GetMapping("/me/role")
    public ApiResponse<MemberRoleResponse> getMyRole(@AuthenticationPrincipal CustomUserDetails userDetails) {
        MemberRole role = userDetails.getMemberRole();
        MemberRoleResponse data = MemberRoleResponse.of(role);
        return ApiResponse.ok(data);
    }

    @PatchMapping("/me/username")
    public ApiResponse<ModifyUsernameResponse> modifyUsername(@AuthenticationPrincipal CustomUserDetails userDetails
            , @Valid @RequestBody ModifyUsernameRequest request) {

        Long memberId = userDetails.getMemberId();
        ModifyUsernameResponse modifyUsernameResponse = memberService.modifyUsername(memberId, request);
        return ApiResponse.ok(modifyUsernameResponse);
    }

    @PatchMapping("/me/password")
    public ApiResponse<ModifyPasswordResponse> modifyPassword(@AuthenticationPrincipal CustomUserDetails userDetails
            , @Valid @RequestBody ModifyPasswordRequest request, HttpServletResponse response) {

        ModifyPasswordResponse modifyPasswordResponse = memberService.modifyPassword(userDetails, request);

        response.setHeader("Authorization", "Bearer " + modifyPasswordResponse.getAccessToken());
        response.addCookie(CookieUtil.createCookie("refresh", modifyPasswordResponse.getRefreshToken(), ExpiredTime.COOKIE_REFRESH_MAX_AGE));

        return ApiResponse.ok(modifyPasswordResponse);
    }

    @DeleteMapping("/me/status")
    public ApiResponse<Void> delete(@AuthenticationPrincipal CustomUserDetails userDetails, @RequestBody DeleteMemberRequest request) {

        memberService.delete(userDetails, request);
        return ApiResponse.ok(null);
    }

}
