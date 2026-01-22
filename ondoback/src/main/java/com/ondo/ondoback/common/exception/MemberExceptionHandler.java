package com.ondo.ondoback.common.exception;

import com.ondo.ondoback.controller.MemberController;
import com.ondo.ondoback.dto.StatusResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = {MemberController.class})
public class MemberExceptionHandler {

    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public StatusResponse handleMethodArgumentNotValidException() {
        return StatusResponse.of(HttpStatus.BAD_REQUEST, "입력 형식 오류");
    }

    @ResponseStatus(HttpStatus.CONFLICT)
    @ExceptionHandler(ConflictException.class)
    public StatusResponse handleConflictException(ConflictException ex) {
        return StatusResponse.of(HttpStatus.CONFLICT, ex.getMessage());
    }

    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ExceptionHandler(BadRequestException.class)
    public StatusResponse handleBadRequestException(BadRequestException ex) {
        return StatusResponse.of(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    @ExceptionHandler(RuntimeException.class)
    public StatusResponse handleRuntimeException() {
        return StatusResponse.of(HttpStatus.INTERNAL_SERVER_ERROR, "내부 서버 오류");
    }
}

