package com.ondo.ondoback.trash.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.trash.domain.enums.TemplateStatus;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SelfIntroTemplate extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classroom_id", nullable = false)
    private Classroom classroom;

    @Column(name = "school_year", nullable = false)
    private Integer schoolYear;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false)
    private Integer version;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TemplateStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private Member createdBy;

    @OneToMany(mappedBy = "template", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderNo ASC")
    private List<SelfIntroField> fields = new ArrayList<>();

    private SelfIntroTemplate(Classroom classroom, Integer schoolYear, String name, Integer version, Member createdBy) {
        this.classroom = classroom;
        this.schoolYear = schoolYear;
        this.name = name;
        this.version = version;
        this.createdBy = createdBy;
        this.status = TemplateStatus.DRAFT;
    }

    public static SelfIntroTemplate draft(Classroom classroom, Integer schoolYear, String name, Integer version, Member createdBy) {
        return new SelfIntroTemplate(classroom, schoolYear, name, version, createdBy);
    }

    public void replaceFields(List<SelfIntroField> newFields) {
        this.fields.clear();
        for (SelfIntroField f : newFields) {
            f.attach(this);
            this.fields.add(f);
        }
    }

    public void publish() {
        this.status = TemplateStatus.PUBLISHED;
    }

    public void archive() {
        this.status = TemplateStatus.ARCHIVED;
    }

    public boolean isDraft() {
        return this.status == TemplateStatus.DRAFT;
    }
}
