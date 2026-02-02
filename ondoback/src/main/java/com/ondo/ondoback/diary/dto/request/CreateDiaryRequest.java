package com.ondo.ondoback.diary.dto.request;

import com.ondo.ondoback.diary.domain.Mood;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CreateDiaryRequest {

    @NotBlank
    private String content;

    @NotNull
    private LocalDate writtenDate;

    private Mood mood;
}
