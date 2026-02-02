package com.ondo.ondoback.trash.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CreateSubmissionRequest {
    @NotNull
    private Long templateId;
}
