package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Notice;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class NoticeResponse {

    private Long noticeId;
    private LocalDate noticeDate;
    private String text;

    public static NoticeResponse from(Notice notice) {
        return new NoticeResponse(
                notice.getId(),
                notice.getNoticeDate(),
                notice.getText()
        );
    }
}

