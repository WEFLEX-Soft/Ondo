package com.ondo.ondoback.selfIntro.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class SelfIntroQuestionReplaceRequest {

    @NotEmpty
    private List<String> questions;

    public SelfIntroQuestionReplaceRequest() {
    }

    public SelfIntroQuestionReplaceRequest(List<String> questions) {
        this.questions = questions;
    }
}
