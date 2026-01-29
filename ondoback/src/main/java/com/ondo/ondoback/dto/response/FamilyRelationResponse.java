package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.FamilyRelation;
import com.ondo.ondoback.domain.Member;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class FamilyRelationResponse {

    private Long childId;
    private String childName;
    private Long parentId;
    private String parentName;

    private FamilyRelationResponse(Long childId, String childName, Long parentId, String parentName) {
        this.childId = childId;
        this.childName = childName;
        this.parentId = parentId;
        this.parentName = parentName;
    }

    public static FamilyRelationResponse from(FamilyRelation familyRelation) {
        Member child = familyRelation.getChild();
        Member parent = familyRelation.getParent();

        return new FamilyRelationResponse(child.getId(), child.getUsername(), parent.getId(), parent.getUsername());
    }
}
