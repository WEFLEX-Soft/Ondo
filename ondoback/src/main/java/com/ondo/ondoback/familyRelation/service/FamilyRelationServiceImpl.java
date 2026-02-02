package com.ondo.ondoback.familyRelation.service;

import com.ondo.ondoback._global.exception.ForbiddenException;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback._global.exception.UnauthorizedException;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.familyRelation.domain.FamilyRelation;
import com.ondo.ondoback.familyRelation.dto.request.FamilyRelationRequest;
import com.ondo.ondoback.familyRelation.dto.response.ChildrenResponse;
import com.ondo.ondoback.familyRelation.dto.response.FamilyRelationResponse;
import com.ondo.ondoback.familyRelation.repository.FamilyRelationRepository;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.member.domain.MemberRole;
import com.ondo.ondoback.member.domain.MemberStatus;
import com.ondo.ondoback.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class FamilyRelationServiceImpl implements FamilyRelationService {

    private final MemberRepository memberRepository;
    private final FamilyRelationRepository familyRelationRepository;

    @Override
    public FamilyRelationResponse createFamilyRelation(CustomUserDetails userDetails, FamilyRelationRequest request) {
        Long parentId = userDetails.getMemberId();
        Member parent = memberRepository.findById(parentId)
                .map(member -> {
                    if (member.getStatus() != MemberStatus.ACTIVE)
                        throw new UnauthorizedException("Ghost User");
                    return member;
                })
                .orElseThrow(() -> new UnauthorizedException("Ghost User"));

        Member child = memberRepository.findByAccountId(request.getChildAccountId())
                .map(member -> {
                    if (member.getStatus() != MemberStatus.ACTIVE)
                        throw new NotFoundException("Not found member");
                    if (member.getRole() != MemberRole.ROLE_STUDENT)
                        throw new NotFoundException("Not found member");
                    return member;
                })
                .orElseThrow(() -> new NotFoundException("Not found member"));

        if (familyRelationRepository.existsByChild_Id(child.getId()))
            throw new ForbiddenException("자식으로 연결 할 수 없습니다.");
        
        FamilyRelation saved = familyRelationRepository.save(FamilyRelation.of(child, parent));
        return FamilyRelationResponse.from(saved);
    }

    @Override
    public List<ChildrenResponse> getChildren(CustomUserDetails userDetails) {
        Long parentId = userDetails.getMemberId();

        List<Long> childIds = familyRelationRepository.findChildIdsByParentId(parentId);
        return childIds.stream()
                .map(childId -> ChildrenResponse.of(childId, parentId))
                .toList();
    }
}
