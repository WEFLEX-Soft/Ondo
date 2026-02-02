package com.ondo.ondoback.auth.service;

import com.ondo.ondoback.auth.dto.response.ReissueResponse;

public interface ReissueService {

    ReissueResponse reissue(String refresh);
}
