package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Diary;
import com.ondo.ondoback.domain.enums.Mood;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DiaryItemResponse {
    private Long id;
    private String content;
    private java.time.LocalDate diaryDate;
    private Mood mood;
    private Mood aiEmotion;
    private String aiAnalysis;
    private java.time.LocalDateTime createdAt;
    private java.time.LocalDateTime updatedAt;

    public static DiaryItemResponse from(Diary d) {
        return DiaryItemResponse.builder()
                .id(d.getId())
                .content(d.getContent())
                .diaryDate(d.getWrittenDate())
                .mood(d.getMood())
                .aiEmotion(d.getAiEmotion())
                .aiAnalysis(d.getAiAnalysis())
                .createdAt(d.getCreatedAt())
                .updatedAt(d.getUpdatedAt())
                .build();
    }
}