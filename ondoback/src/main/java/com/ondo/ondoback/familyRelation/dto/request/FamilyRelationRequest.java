package com.ondo.ondoback.familyRelation.dto.request;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class FamilyRelationRequest {

    private String childAccountId;
}
