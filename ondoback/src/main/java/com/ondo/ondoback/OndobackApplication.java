package com.ondo.ondoback;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableAsync;

@EnableAsync
@EnableJpaAuditing
@SpringBootApplication
public class OndobackApplication {

    public static void main(String[] args) {
        SpringApplication.run(OndobackApplication.class, args);
    }

}
