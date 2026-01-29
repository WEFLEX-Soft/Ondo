package com.ondo.ondoback.service;

import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.dto.request.FamilyRelationRequest;
import com.ondo.ondoback.dto.response.FamilyRelationResponse;

public interface FamilyRelationServiceV2 {
    FamilyRelationResponse createFamilyRelation(CustomUserDetails userDetails, FamilyRelationRequest request);
}
