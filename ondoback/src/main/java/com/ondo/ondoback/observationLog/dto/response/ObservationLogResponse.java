package com.ondo.ondoback.observationLog.dto.response;

import com.ondo.ondoback.observationLog.domain.ObservationCategory;
import com.ondo.ondoback.observationLog.domain.ObservationLog;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class ObservationLogResponse {

    private Long obsLogId;
    private Long classroomId;
    private Long studentId;

    private String content;
    private LocalDate observationDate;
    private ObservationCategory category;

    public static ObservationLogResponse from(ObservationLog log) {
        return new ObservationLogResponse(
                log.getId(),
                log.getClassroom().getId(),
                log.getStudent().getId(),
                log.getContent(),
                log.getObservationDate(),
                log.getCategory()
        );
    }
}
