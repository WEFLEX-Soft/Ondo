package com.ondo.ondoback.selfIntro.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class StudentIntroSaveRequest {

    @Valid
    @NotEmpty
    private List<AnswerItem> answers;

    public StudentIntroSaveRequest() {}

    public StudentIntroSaveRequest(List<AnswerItem> answers) {
        this.answers = answers;
    }

    public List<AnswerItem> getAnswers() {
        return answers;
    }

    public static class AnswerItem {

        @NotNull
        private Long questionId;

        private String answer;

        public AnswerItem() {}

        public AnswerItem(Long questionId, String answer) {
            this.questionId = questionId;
            this.answer = answer;
        }

        public Long getQuestionId() {
            return questionId;
        }

        public String getAnswer() {
            return answer;
        }
    }
}
