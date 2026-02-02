package com.ondo.ondoback.trash.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
public class SaveAnswersRequest {
    @NotEmpty
    @Valid
    private List<AnswerRequest> answers;
}
