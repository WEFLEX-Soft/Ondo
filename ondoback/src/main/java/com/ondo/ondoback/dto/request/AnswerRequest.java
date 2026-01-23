package com.ondo.ondoback.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class AnswerRequest {
    @NotNull
    private Long fieldId;

    private String valueText;
    private String valueJson;
    private Float confidence;
}
