package com.ondo.ondoback.trash.repository;

import com.ondo.ondoback.trash.domain.SelfIntroTemplate;
import com.ondo.ondoback.trash.domain.enums.TemplateStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SelfIntroTemplateRepository extends JpaRepository<SelfIntroTemplate, Long> {

    @Query("""
                select coalesce(max(t.version), 0)
                from SelfIntroTemplate t
                where t.classroom.id = :classroomId and t.schoolYear = :year
            """)
    int findMaxVersion(@Param("classroomId") Long classroomId, @Param("year") Integer year);

    @Query("""
                select distinct t
                from SelfIntroTemplate t
                left join fetch t.fields f
                where t.classroom.id = :classroomId
                  and t.schoolYear = :year
                  and t.status = :status
                order by f.orderNo asc
            """)
    List<SelfIntroTemplate> findActiveWithFields(
            @Param("classroomId") Long classroomId,
            @Param("year") Integer year,
            @Param("status") TemplateStatus status
    );

    @Query("""
                select distinct t
                from SelfIntroTemplate t
                left join fetch t.fields f
                where t.id = :templateId
                order by f.orderNo asc
            """)
    Optional<SelfIntroTemplate> findByIdWithFields(@Param("templateId") Long templateId);

    List<SelfIntroTemplate> findByClassroom_IdAndSchoolYearAndStatus(Long classroomId, Integer schoolYear, TemplateStatus status);

    @Query("""
                select t from SelfIntroTemplate t
                where t.classroom.id = :classroomId
                  and (:year is null or t.schoolYear = :year)
                  and (:status is null or t.status = :status)
                  and (:keyword is null or t.name like concat('%', :keyword, '%'))
                order by t.updatedAt desc
            """)
    Page<SelfIntroTemplate> searchTemplates(
            @Param("classroomId") Long classroomId,
            @Param("year") Integer year,
            @Param("status") TemplateStatus status,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    @Query("""
                select t from SelfIntroTemplate t
                left join fetch t.fields f
                where t.id = :templateId
            """)
    Optional<SelfIntroTemplate> findByIdFetchFields(@Param("templateId") Long templateId);

    boolean existsByIdAndClassroomTeacherId(Long templateId, Long teacherId);
}

