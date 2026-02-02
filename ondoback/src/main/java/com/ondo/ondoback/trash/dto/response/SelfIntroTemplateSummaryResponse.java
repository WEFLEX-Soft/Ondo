package com.ondo.ondoback.trash.dto.response;

import com.ondo.ondoback.trash.domain.SelfIntroTemplate;
import com.ondo.ondoback.trash.domain.enums.TemplateStatus;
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
