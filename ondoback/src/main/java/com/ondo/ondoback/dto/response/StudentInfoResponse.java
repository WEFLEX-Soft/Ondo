package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Diary;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.ObservationLog;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.util.List;


// TODO : 엔티티 분리 필요 DiaryResponse, OLogResponse
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentInfoResponse {
    private Long id;
    private String name;
    private String email;
    private List<ObservationLog> observationLogs;
    private List<Diary> diaries;

    public static StudentInfoResponse fromO(Member m, List<ObservationLog> observationLogs) {
        return StudentInfoResponse.builder()
                .id(m.getId())
                .name(m.getUsername())
                .email(m.getEmail())
                .observationLogs(observationLogs)
                .build();
    }

    public static StudentInfoResponse fromD(Member m, List<Diary> diaries) {
        return StudentInfoResponse.builder()
                .id(m.getId())
                .name(m.getUsername())
                .email(m.getEmail())
                .diaries(diaries)
                .build();
    }
}
