package com.ondo.ondoback.familyRelation.service;

import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.familyRelation.dto.request.FamilyRelationRequest;
import com.ondo.ondoback.familyRelation.dto.response.ChildrenResponse;
import com.ondo.ondoback.familyRelation.dto.response.FamilyRelationResponse;

import java.util.List;

public interface FamilyRelationService {
    FamilyRelationResponse createFamilyRelation(CustomUserDetails userDetails, FamilyRelationRequest request);

    List<ChildrenResponse> getChildren(CustomUserDetails userDetails);
}
