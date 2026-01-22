package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Diary;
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
public class DiariesResponse {
    private Long id;
    private String name;
    private List<DiaryItemResponse> diaries;

    public static DiariesResponse from(Student m, List<Diary> diaries) {
        return DiariesResponse.builder()
                .id(m.getId())
                .name(m.getName())
                .diaries(diaries.stream().map(DiaryItemResponse::from).toList())
                .build();
    }
}
