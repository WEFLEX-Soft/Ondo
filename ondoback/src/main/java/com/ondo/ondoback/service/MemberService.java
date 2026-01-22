package com.ondo.ondoback.service;

import com.ondo.ondoback.dto.RegisterRequest;
import com.ondo.ondoback.dto.RegisterSuccessResponse;

public interface MemberService {

    void tempRegister(RegisterRequest request);
    
    RegisterSuccessResponse register(String token);
}
