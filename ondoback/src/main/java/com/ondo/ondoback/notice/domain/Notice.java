package com.ondo.ondoback.notice.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.classroom.domain.Classroom;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Getter
@Table(name = "notice")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Notice extends BaseTimeEntity {

    @Column(nullable = false, columnDefinition = "TEXT")
    private String text;

    @Column(nullable = false)
    private LocalDate noticeDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classroom_id", nullable = false)
    private Classroom classroom;

    private Notice(String text, LocalDate noticeDate, Classroom classroom) {
        this.text = text;
        this.noticeDate = noticeDate;
        this.classroom = classroom;
    }

    public static Notice of(String text, LocalDate noticeDate, Classroom classroom) {
        return new Notice(text, noticeDate, classroom);
    }

    public void update(String text, LocalDate noticeDate) {
        this.text = text;
        this.noticeDate = noticeDate;
    }
}
