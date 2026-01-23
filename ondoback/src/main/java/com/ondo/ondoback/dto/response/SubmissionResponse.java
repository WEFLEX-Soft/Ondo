package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.enums.SubmissionStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class SubmissionResponse {
    private Long submissionId;
    private Long templateId;
    private Long studentId;
    private SubmissionStatus status;
}
