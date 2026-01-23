package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.ObservationLog;
import com.ondo.ondoback.domain.Student;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ObservationLogsResponse {
    private Long studentId;
    private String name;
    private List<ObservationLogItemResponse> observationLogs;

    public static ObservationLogsResponse from(Student s, List<ObservationLog> logs) {
        return ObservationLogsResponse.builder()
                .studentId(s.getId())
                .name(s.getName())
                .observationLogs(logs.stream().map(ObservationLogItemResponse::from).toList())
                .build();
    }
}
