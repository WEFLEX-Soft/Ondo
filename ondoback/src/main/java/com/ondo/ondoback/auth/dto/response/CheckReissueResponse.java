package com.ondo.ondoback.auth.dto.response;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CheckReissueResponse {
    private boolean isReissueRequired;

    public CheckReissueResponse(boolean isReissueRequired) {
        this.isReissueRequired = isReissueRequired;
    }
}
