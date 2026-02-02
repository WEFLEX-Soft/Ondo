package com.ondo.ondoback._global.common.util;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ondo.ondoback.auth.dto.response.CheckReissueResponse;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

public class ResponseUtil {

    public static void setResponse(HttpServletResponse response, String message, HttpStatus status, CheckReissueResponse checkReissueResponse) throws IOException {

        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        Map<String, Object> body = new HashMap<>();
        body.put("status", status.value());
        body.put("message", message);
        body.put("data", checkReissueResponse);

        new ObjectMapper().writeValue(response.getWriter(), body);
    }
}
