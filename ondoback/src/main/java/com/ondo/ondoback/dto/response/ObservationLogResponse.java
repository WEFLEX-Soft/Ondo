package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.ObservationLog;
import com.ondo.ondoback.domain.enums.ObservationCategory;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class ObservationLogResponse {

    private Long id;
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
