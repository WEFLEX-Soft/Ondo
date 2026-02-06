package com.ondo.ondoback.meeting.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class AiSummaryResponse {

    List<CategorySummary> categories;

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategorySummary {
        String category;
        String summary;
    }
}

