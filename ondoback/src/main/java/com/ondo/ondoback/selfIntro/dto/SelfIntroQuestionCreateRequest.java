package com.ondo.ondoback.selfIntro.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SelfIntroQuestionCreateRequest {
    @NotBlank
    private String content;

    @NotNull
    private Integer orderNo;

    // getter/setter
}

