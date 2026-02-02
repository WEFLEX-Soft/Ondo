package com.ondo.ondoback.trash.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter

@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SelfIntroAnswer extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submission_id", nullable = false)
    private SelfIntroSubmission submission;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "field_id", nullable = false)
    private SelfIntroField field;

    @Column(name = "value_text", columnDefinition = "text")
    private String valueText;

    @Column(name = "value_json", columnDefinition = "text")
    private String valueJson;

    private Float confidence;

    private SelfIntroAnswer(SelfIntroSubmission submission, SelfIntroField field, String valueText, String valueJson, Float confidence) {
        this.submission = submission;
        this.field = field;
        this.valueText = valueText;
        this.valueJson = valueJson;
        this.confidence = confidence;
    }

    public static SelfIntroAnswer of(SelfIntroSubmission submission, SelfIntroField field, String valueText, String valueJson, Float confidence) {
        return new SelfIntroAnswer(submission, field, valueText, valueJson, confidence);
    }

    public void update(String valueText, String valueJson, Float confidence) {
        this.valueText = valueText;
        this.valueJson = valueJson;
        this.confidence = confidence;
    }
}
