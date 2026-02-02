package com.ondo.ondoback.trash.dto.response;

import com.ondo.ondoback.trash.domain.SelfIntroField;
import com.ondo.ondoback.trash.domain.SelfIntroTemplate;
import com.ondo.ondoback.trash.domain.enums.FieldType;
import com.ondo.ondoback.trash.domain.enums.TemplateStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@AllArgsConstructor
public class SelfIntroTemplateResponse {

    private Long templateId;
    private Long classroomId;
    private Integer schoolYear;
    private String name;
    private Integer version;
    private TemplateStatus status;
    private List<FieldRes> fields;

    public static SelfIntroTemplateResponse from(SelfIntroTemplate t) {
        List<FieldRes> fieldResList = (t.getFields() == null)
                ? Collections.emptyList()
                : t.getFields().stream()
                .map(SelfIntroTemplateResponse::fromField)
                .collect(Collectors.toList());

        return new SelfIntroTemplateResponse(
                t.getId(),
                t.getClassroom().getId(),
                t.getSchoolYear(),
                t.getName(),
                t.getVersion(),
                t.getStatus(),
                fieldResList
        );
    }

    private static FieldRes fromField(SelfIntroField f) {
        return new FieldRes(
                f.getId(),
                f.getFieldKey(),
                f.getLabel(),
                f.getType(),
                f.isRequired(),
                f.getOrderNo(),
                f.getPlaceholder(),
                f.getOptionsJson(),
                f.getValidationJson()
        );
    }

    @Getter
    @AllArgsConstructor
    public static class FieldRes {
        private Long fieldId;
        private String fieldKey;
        private String label;
        private FieldType type;
        private boolean required;
        private int orderNo;
        private String placeholder;
        private String optionsJson;
        private String validationJson;
    }
}
