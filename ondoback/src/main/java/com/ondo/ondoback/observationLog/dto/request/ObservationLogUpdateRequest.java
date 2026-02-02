package com.ondo.ondoback.observationLog.dto.request;

import com.ondo.ondoback.observationLog.domain.ObservationCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;

import java.time.LocalDate;

@Getter
public class ObservationLogUpdateRequest {

    @NotBlank
    private String content;

    @NotNull
    private LocalDate observationDate;

    @NotNull
    private ObservationCategory category;
}

