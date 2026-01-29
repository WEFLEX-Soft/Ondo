package com.ondo.ondoback.controller;

import com.ondo.ondoback.common.constant.ApiPath;
import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.dto.request.FamilyRelationRequest;
import com.ondo.ondoback.dto.response.FamilyRelationResponse;
import com.ondo.ondoback.service.FamilyRelationServiceV2;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(ApiPath.V1 + "/familyRelation")
@RequiredArgsConstructor
public class FamilyRelationController {

    private final FamilyRelationServiceV2 familyRelationService;

    @PostMapping
    public FamilyRelationResponse createFamilyRelation(@AuthenticationPrincipal CustomUserDetails userDetails
            , @RequestBody FamilyRelationRequest request) {
        return familyRelationService.createFamilyRelation(userDetails, request);
    }
}
