package com.ondo.ondoback.dto.request;

import com.ondo.ondoback.domain.enums.Mood;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;

import java.time.LocalDate;

@Getter
public class DiaryCreateRequest {

    @NotBlank
    private String content;

    @NotNull
    private LocalDate writtenDate;

    private Mood mood;
}
