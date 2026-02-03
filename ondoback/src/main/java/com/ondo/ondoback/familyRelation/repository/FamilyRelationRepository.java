package com.ondo.ondoback.familyRelation.repository;

import com.ondo.ondoback.familyRelation.domain.FamilyRelation;
import com.ondo.ondoback.member.domain.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface FamilyRelationRepository extends JpaRepository<FamilyRelation, Long> {

    @Query("select fr.child.id from FamilyRelation fr where fr.parent.id = :parentId")
    List<Long> findChildIdsByParentId(@Param("parentId") Long parentId);

    @Query("select fr.child from FamilyRelation fr where fr.parent.id = :parentId")
    List<Member> findChildrenByParentId(@Param("parentId") Long parentId);

    boolean existsByChild_Id(Long childId);

    boolean existsByChild_IdAndParent_Id(Long childId, Long parentId);

    List<FamilyRelation> findByParent_Id(Long parentId);

    Optional<FamilyRelation> findByChild_Id(Long childId);
    
    Optional<FamilyRelation> findByChildIdAndParentId(Long childId, Long parentId);
}
