package com.ondo.ondoback.common.exception;

import com.ondo.ondoback.common.constant.CommonErrorMessage;
import com.ondo.ondoback.dto.response.StatusResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class EveryExceptionHandler {

    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public StatusResponse handleMethodArgumentNotValidException() {
        return StatusResponse.of(HttpStatus.BAD_REQUEST, "Invalid input format");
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
        return StatusResponse.of(HttpStatus.INTERNAL_SERVER_ERROR, "Internal Server Error");
    }

    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    @ExceptionHandler(AuthenticationException.class)
    public StatusResponse handleAuthenticationException() {
        return StatusResponse.of(HttpStatus.UNAUTHORIZED, CommonErrorMessage.UNAUTHORIZED_USER);
    }

    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    @ExceptionHandler(UnauthorizedException.class)
    public StatusResponse handleUnauthorizedException(UnauthorizedException ex) {
        return StatusResponse.of(HttpStatus.UNAUTHORIZED, ex.getMessage());
    }

    @ResponseStatus(HttpStatus.NOT_FOUND)
    @ExceptionHandler(NotFoundException.class)
    public StatusResponse handleUnauthorizedException(NotFoundException ex) {
        return StatusResponse.of(HttpStatus.NOT_FOUND, ex.getMessage());
    }
}

