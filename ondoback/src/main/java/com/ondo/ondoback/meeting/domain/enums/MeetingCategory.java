package com.ondo.ondoback.meeting.domain.enums;

public enum MeetingCategory {

    //상담 유형(카테고리) enum

    학습, 생활, 가정, 친구, 진로, 민원;

    public static MeetingCategory from(String value) {
        if (value == null || value.trim().isEmpty()) return null;
        return MeetingCategory.valueOf(value.trim());
    }
}
