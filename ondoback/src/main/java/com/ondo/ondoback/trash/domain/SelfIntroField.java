package com.ondo.ondoback.trash.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.trash.domain.enums.FieldType;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SelfIntroField extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id", nullable = false)
    private SelfIntroTemplate template;

    @Column(name = "field_key", nullable = false, length = 50)
    private String fieldKey;

    @Column(nullable = false, length = 100)
    private String label;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private FieldType type;

    @Column(nullable = false)
    private boolean required;

    @Column(name = "order_no", nullable = false)
    private int orderNo;

    @Column(length = 200)
    private String placeholder;

    @Column(name = "options_json", columnDefinition = "text")
    private String optionsJson;

    @Column(name = "validation_json", columnDefinition = "text")
    private String validationJson;

    private SelfIntroField(String fieldKey, String label, FieldType type, boolean required, int orderNo,
                           String placeholder, String optionsJson, String validationJson) {
        this.fieldKey = fieldKey;
        this.label = label;
        this.type = type;
        this.required = required;
        this.orderNo = orderNo;
        this.placeholder = placeholder;
        this.optionsJson = optionsJson;
        this.validationJson = validationJson;
    }

    public static SelfIntroField of(String fieldKey, String label, FieldType type, boolean required, int orderNo,
                                    String placeholder, String optionsJson, String validationJson) {
        return new SelfIntroField(fieldKey, label, type, required, orderNo, placeholder, optionsJson, validationJson);
    }

    void attach(SelfIntroTemplate template) {
        this.template = template;
    }
}
