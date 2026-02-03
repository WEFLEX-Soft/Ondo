package com.ondo.ondoback.selfIntro.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public class SelfIntroQuestionAppendRequest {

    @NotEmpty
    private List<String> questions;

    public SelfIntroQuestionAppendRequest() {}

    public SelfIntroQuestionAppendRequest(List<String> questions) {
        this.questions = questions;
    }

    public List<String> getQuestions() {
        return questions;
    }
}
