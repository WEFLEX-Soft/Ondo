package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.enums.TemplateStatus;
import com.ondo.ondoback.domain.selfintro.SelfIntroTemplate;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class SelfIntroTemplateSummaryResponse {

    private Long templateId;
    private Long classroomId;
    private Integer schoolYear;
    private String name;
    private Integer version;
    private TemplateStatus status;
    private LocalDateTime updatedAt;

    public static SelfIntroTemplateSummaryResponse from(SelfIntroTemplate t) {
        return new SelfIntroTemplateSummaryResponse(
                t.getId(),
                t.getClassroom().getId(),
                t.getSchoolYear(),
                t.getName(),
                t.getVersion(),
                t.getStatus(),
                t.getUpdatedAt()
        );
    }
}
