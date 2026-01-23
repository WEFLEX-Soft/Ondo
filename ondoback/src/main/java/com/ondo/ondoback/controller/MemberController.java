package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.constant.ApiPath;
import com.ondo.ondoback.dto.request.RegisterRequest;
import com.ondo.ondoback.dto.response.RegisterSuccessResponse;
import com.ondo.ondoback.dto.response.StatusResponse;
import com.ondo.ondoback.service.MemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(ApiPath.V1 + "/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @PostMapping
    public StatusResponse tempRegister(@Valid @RequestBody RegisterRequest request) {
        memberService.tempRegister(request);
        return StatusResponse.of(HttpStatus.OK, "Registration Pending: Email Verification Required");
    }

    @GetMapping("/verify")
    public RegisterSuccessResponse verifyEmail(@RequestParam String token) {
        return memberService.register(token);
    }
}
