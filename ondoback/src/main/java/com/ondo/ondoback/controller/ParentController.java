package com.ondo.ondoback.controller;

import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.dto.response.MemberResponse;
import com.ondo.ondoback.service.FamilyRelationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/parent")
@RequiredArgsConstructor
public class ParentController {

    private final FamilyRelationService familyRelationService;

    @GetMapping("/{parentId}/children")
    public ResponseEntity<List<MemberResponse>> getChildren(
            @PathVariable Long parentId
    ) {
        List<Member> children = familyRelationService.getChildrenByParentId(parentId);

        List<MemberResponse> res = children.stream()
                .map(MemberResponse::from)
                .toList();

        return ResponseEntity.ok(res);
    }

}
