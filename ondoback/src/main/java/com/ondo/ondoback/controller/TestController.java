package com.ondo.ondoback.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 테스트용 컨틀롤러
 */
@Slf4j
@RestController
public class TestController {

    @GetMapping("/test")
    public String test() {
        return "test controller";
    }

    @GetMapping()
    public String main() {
        String name = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("name : {}", name);
        return "main controller";
    }
}
