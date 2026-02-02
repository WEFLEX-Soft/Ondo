package com.ondo.ondoback.familyRelation.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.familyRelation.dto.request.FamilyRelationRequest;
import com.ondo.ondoback.familyRelation.dto.response.ChildrenResponse;
import com.ondo.ondoback.familyRelation.dto.response.FamilyRelationResponse;
import com.ondo.ondoback.familyRelation.service.FamilyRelationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "FamilyRelation", description = "부모 - 자식 연결 API")
@RestController
@RequestMapping(ApiPath.PATH + "/familyRelation")
@RequiredArgsConstructor
public class FamilyRelationController {

    private final FamilyRelationService familyRelationService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<FamilyRelationResponse> createFamilyRelation(@AuthenticationPrincipal CustomUserDetails userDetails
            , @RequestBody FamilyRelationRequest request) {
        FamilyRelationResponse familyRelationResponse = familyRelationService.createFamilyRelation(userDetails, request);
        return ApiResponse.created(familyRelationResponse);
    }

    @GetMapping
    public ApiResponse<List<ChildrenResponse>> getChildren(@AuthenticationPrincipal CustomUserDetails userDetails) {
        List<ChildrenResponse> data = familyRelationService.getChildren(userDetails);
        return ApiResponse.ok(data);
    }
}
