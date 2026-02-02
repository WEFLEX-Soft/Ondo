package com.ondo.ondoback.trash.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CreateTemplateRequest {
    @NotNull
    private Integer year;

    @NotBlank
    private String name;
}