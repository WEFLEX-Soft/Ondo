package com.ondo.ondoback.trash.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.trash.domain.enums.SubmissionStatus;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SelfIntroSubmission extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id", nullable = false)
    private SelfIntroTemplate template;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Member student;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SubmissionStatus status;

    private OffsetDateTime submittedAt;

    private SelfIntroSubmission(SelfIntroTemplate template, Member student) {
        this.template = template;
        this.student = student;
        this.status = SubmissionStatus.DRAFT;
    }

    public static SelfIntroSubmission draft(SelfIntroTemplate template, Member student) {
        return new SelfIntroSubmission(template, student);
    }

    public boolean isDraft() {
        return this.status == SubmissionStatus.DRAFT;
    }

    public void submitNow() {
        this.status = SubmissionStatus.SUBMITTED;
        this.submittedAt = OffsetDateTime.now();
    }
}
