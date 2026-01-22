package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Diary;
import com.ondo.ondoback.domain.enums.Mood;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class DiaryResponse {
    private Long id;
    private Long studentId;
    private Long classroomId;
    private String content;
    private LocalDate writtenDate;
    private Mood mood;

    public static DiaryResponse from(Diary d) {
        return new DiaryResponse(
                d.getId(),
                d.getStudent().getId(),
                d.getClassroom().getId(),
                d.getContent(),
                d.getWrittenDate(),
                d.getMood()
        );
    }
}
