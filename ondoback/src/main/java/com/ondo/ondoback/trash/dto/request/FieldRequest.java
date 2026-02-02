package com.ondo.ondoback.trash.dto.request;

import com.ondo.ondoback.trash.domain.enums.FieldType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class FieldRequest {

    @NotBlank
    private String fieldKey;

    @NotBlank
    private String label;

    @NotNull
    private FieldType type;

    @NotNull
    private Boolean required;

    @NotNull
    private Integer orderNo;

    private String placeholder;
    private String optionsJson;
    private String validationJson;
}
