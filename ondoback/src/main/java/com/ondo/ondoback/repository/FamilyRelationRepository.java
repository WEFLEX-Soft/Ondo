package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.FamilyRelation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FamilyRelationRepository extends JpaRepository<FamilyRelation, Long> {

    // 부모 id로 자녀(Member) id 목록
    @Query("select fr.child.id from FamilyRelation fr where fr.parent.id = :parentId")
    List<Long> findChildIdsByParentId(@Param("parentId") Long parentId);

    // (옵션) 부모 id로 자녀 Member 엔티티 목록이 필요하면
    @Query("select fr.child from FamilyRelation fr where fr.parent.id = :parentId")
    List<com.ondo.ondoback.domain.Member> findChildrenByParentId(@Param("parentId") Long parentId);
}
