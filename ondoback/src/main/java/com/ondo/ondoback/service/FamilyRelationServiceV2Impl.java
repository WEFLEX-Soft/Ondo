package com.ondo.ondoback.service;

import com.ondo.ondoback.common.exception.NotFoundException;
import com.ondo.ondoback.common.exception.UnauthorizedException;
import com.ondo.ondoback.domain.FamilyRelation;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.enums.MemberRole;
import com.ondo.ondoback.domain.enums.MemberStatus;
import com.ondo.ondoback.dto.CustomUserDetails;
import com.ondo.ondoback.dto.request.FamilyRelationRequest;
import com.ondo.ondoback.dto.response.FamilyRelationResponse;
import com.ondo.ondoback.repository.FamilyRelationRepository;
import com.ondo.ondoback.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class FamilyRelationServiceV2Impl implements FamilyRelationServiceV2 {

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

        FamilyRelation saved = familyRelationRepository.save(FamilyRelation.of(child, parent));
        return FamilyRelationResponse.from(saved);
    }
}
