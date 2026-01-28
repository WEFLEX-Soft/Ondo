package com.ondo.ondoback.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;

@Getter
public class FamilyRelationCreateRequest {
    @NotNull
    private Long studentMemberId;

    @NotNull
    private Long parentMemberId;
}
