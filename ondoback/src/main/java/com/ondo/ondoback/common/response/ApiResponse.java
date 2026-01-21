package com.ondo.ondoback.common.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ApiResponse<T> {
    private int status;
    private String message;
    private T result;

    public static <T> ApiResponse<T> ok(T result) {
        return new ApiResponse<>(200, "Success", result);
    }

    public static ApiResponse<Void> ok() {
        return new ApiResponse<>(200, "Success", null);
    }
}
