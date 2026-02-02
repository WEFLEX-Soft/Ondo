package com.ondo.ondoback.familyRelation.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.member.domain.Member;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "family_relation")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class FamilyRelation extends BaseTimeEntity {

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "child_id", nullable = false, unique = true)
    private Member child;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id", nullable = false)
    private Member parent;

    private FamilyRelation(Member child, Member parent) {
        this.child = child;
        this.parent = parent;
    }

    public static FamilyRelation of(Member child, Member parent) {
        return new FamilyRelation(child, parent);
    }
}
