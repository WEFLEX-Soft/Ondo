package com.ondo.ondoback.dto.response;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class StatusResponse {

    private int status;
    private String message;

    private StatusResponse(int status, String message) {
        this.status = status;
        this.message = message;
    }

    public static StatusResponse of(HttpStatus status, String message) {
        return new StatusResponse(status.value(), message);
    }
}
