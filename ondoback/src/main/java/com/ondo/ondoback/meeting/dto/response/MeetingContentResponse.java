package com.ondo.ondoback.meeting.dto.response;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ondo.ondoback.meeting.domain.MeetingContent;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Getter
@AllArgsConstructor
@Slf4j
public class MeetingContentResponse {
    private Long meetingContentId;
    private Long meetingId;
    private List<Map<String, String>> categories;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private static final ObjectMapper objectMapper = new ObjectMapper();

    public static MeetingContentResponse from(MeetingContent mc) {
        List<Map<String, String>> categories = null;
        if (mc.getCategorySummaries() != null) {
            try {
                categories = objectMapper.readValue(
                        mc.getCategorySummaries(),
                        new TypeReference<List<Map<String, String>>>() {}
                );
            } catch (Exception e) {
                log.warn("카테고리 파싱 실패", e);
            }
        }

        return new MeetingContentResponse(
                mc.getId(),
                mc.getMeeting().getId(),
                categories,
                mc.getCreatedAt(),
                mc.getUpdatedAt()
        );
    }
}
