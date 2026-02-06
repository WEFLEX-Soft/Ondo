package com.ondo.ondoback.diary.dto.response;

import com.ondo.ondoback.diary.domain.Diary;
import com.ondo.ondoback.diary.domain.Mood;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class DiaryResponse {
    private Long diaryId;
    private Long studentId;
    private Long classroomId;
    private String content;
    private LocalDate writtenDate;
    private Mood mood;
    private Mood aiEmotion;
    private String aiAnalysis;
    private Double ondo;

    public static DiaryResponse from(Diary d) {
        return new DiaryResponse(
                d.getId(),
                d.getStudent().getId(),
                d.getClassroom().getId(),
                d.getContent(),
                d.getWrittenDate(),
                d.getMood(),
                d.getAiEmotion(),
                d.getAiAnalysis(),
                d.getOndo()
        );
    }
}
