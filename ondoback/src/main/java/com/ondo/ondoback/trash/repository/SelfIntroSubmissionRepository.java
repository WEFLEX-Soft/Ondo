package com.ondo.ondoback.trash.repository;

import com.ondo.ondoback.trash.domain.SelfIntroSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SelfIntroSubmissionRepository extends JpaRepository<SelfIntroSubmission, Long> {

    @Query("""
                select s
                from SelfIntroSubmission s
                join fetch s.template t
                left join fetch t.fields f
                where s.id = :id and s.student.id = :studentId
                order by f.orderNo asc
            """)
    Optional<SelfIntroSubmission> findByIdAndStudentIdWithTemplateFields(
            @Param("id") Long id,
            @Param("studentId") Long studentId
    );
}


