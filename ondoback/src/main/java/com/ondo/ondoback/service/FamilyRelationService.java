package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.dto.request.FamilyRelationCreateRequest;
import com.ondo.ondoback.dto.response.ParentCandidateResponse;

import java.util.List;

public interface FamilyRelationService {
    List<ParentCandidateResponse> findParentCandidates(Long teacherId, Long classroomId, String studentName);
    void createFamilyRelation(Long teacherId, Long classroomId, FamilyRelationCreateRequest req);
    public List<Member> getChildrenByParentId(Long parentId);
}
