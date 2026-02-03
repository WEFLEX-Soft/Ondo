package com.ondo.ondoback.selfIntro.dto;

public class StudentIntroQaResponse {

    private String q;
    private String a;

    public StudentIntroQaResponse() {}

    public StudentIntroQaResponse(String q, String a) {
        this.q = q;
        this.a = a;
    }

    public String getQ() {
        return q;
    }

    public String getA() {
        return a;
    }
}
