package com.ondo.ondoback.repository;

import com.ondo.ondoback.domain.FamilyRelation;
import com.ondo.ondoback.domain.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface FamilyRelationRepository extends JpaRepository<FamilyRelation, Long> {

    @Query("select fr.child.id from FamilyRelation fr where fr.parent.id = :parentId")
    List<Long> findChildIdsByParentId(@Param("parentId") Long parentId);

    @Query("select fr.child from FamilyRelation fr where fr.parent.id = :parentId")
    List<Member> findChildrenByParentId(@Param("parentId") Long parentId);

    boolean existsByChild_Id(Long childId);

    List<FamilyRelation> findByParent_Id(Long parentId);
}
