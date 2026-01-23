package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.ObservationLog;
import com.ondo.ondoback.domain.enums.ObservationCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ObservationLogItemResponse {
    private Long id;
    private String content;
    private java.time.LocalDate observationDate;
    private ObservationCategory category;
    private java.time.LocalDateTime createdAt;
    private java.time.LocalDateTime updatedAt;

    public static ObservationLogItemResponse from(ObservationLog log) {
        return ObservationLogItemResponse.builder()
                .id(log.getId())
                .content(log.getContent())
                .observationDate(log.getObservationDate())
                .category(log.getCategory())
                .createdAt(log.getCreatedAt())
                .updatedAt(log.getUpdatedAt())
                .build();
    }
}
