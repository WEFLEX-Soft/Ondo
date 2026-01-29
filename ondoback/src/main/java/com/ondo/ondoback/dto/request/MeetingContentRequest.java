package com.ondo.ondoback.dto.request;

import com.ondo.ondoback.domain.MeetingUtterance;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.stream.Collectors;

@Getter
@NoArgsConstructor
public class MeetingContentRequest {
    private Long meetingId;
    private String sttScript;
    private String aiSummary;

    /**
     * 전체 생성자 (서비스 내부용)
     */
    public MeetingContentRequest(Long meetingId, String sttScript, String aiSummary) {
        this.meetingId = meetingId;
        this.sttScript = sttScript;
        this.aiSummary = aiSummary;
    }

    /**
     * STT 결과만 있는 상태에서 생성 (요약 전)
     */
    public static MeetingContentRequest fromStt(
            Long meetingId,
            List<MeetingUtterance> utterances
    ) {
        String sttScript = utterances.stream()
                .map(MeetingUtterance::getContent)
                .collect(Collectors.joining("\n"));

        return new MeetingContentRequest(
                meetingId,
                sttScript,
                null
        );
    }

    /**
     * STT + AI 요약까지 완료된 상태에서 생성
     */
    public static MeetingContentRequest fromSttAndSummary(
            Long meetingId,
            List<MeetingUtterance> utterances,
            String aiSummary
    ) {
        String sttScript = utterances.stream()
                .map(MeetingUtterance::getContent)
                .collect(Collectors.joining("\n"));

        return new MeetingContentRequest(
                meetingId,
                sttScript,
                aiSummary
        );
    }
}
