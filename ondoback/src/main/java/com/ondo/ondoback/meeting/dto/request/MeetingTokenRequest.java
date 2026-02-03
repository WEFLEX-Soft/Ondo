package com.ondo.ondoback.meeting.dto.request;


import lombok.Getter;
import lombok.NoArgsConstructor;
import org.jetbrains.annotations.NotNull;

@Getter
@NoArgsConstructor
public class MeetingTokenRequest {

    @NotNull
    private Long studentId;

    @NotNull
    private Long classroomId;
}
