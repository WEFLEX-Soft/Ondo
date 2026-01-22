package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.enums.FieldType;
import com.ondo.ondoback.domain.enums.TemplateStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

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

