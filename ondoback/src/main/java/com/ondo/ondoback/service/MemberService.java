package com.ondo.ondoback.service;

import com.ondo.ondoback.dto.request.RegisterRequest;
import com.ondo.ondoback.dto.response.RegisterSuccessResponse;

public interface MemberService {

    void tempRegister(RegisterRequest request);

    RegisterSuccessResponse register(String token);
}
