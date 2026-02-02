package com.ondo.ondoback.familyRelation.dto.response;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ChildrenResponse {

    private Long childId;
    private Long parentId;

    public static ChildrenResponse of(Long childId, Long parentId) {
        return new ChildrenResponse(childId, parentId);
    }
}
