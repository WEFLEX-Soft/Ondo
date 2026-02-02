package com.ondo.ondoback.domain;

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

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notice_id")
    private Long id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String text;

    @Column(nullable = false)
    private LocalDate noticeDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id", nullable = false)
    private Member teacher;

    private Notice(String text, LocalDate noticeDate, Member teacher) {
        this.text = text;
        this.noticeDate = noticeDate;
        this.teacher = teacher;
    }

    public static Notice of(String text, LocalDate noticeDate, Member teacher) {
        return new Notice(text, noticeDate, teacher);
    }

    public void update(String text, LocalDate noticeDate) {
        this.text = text;
        this.noticeDate = noticeDate;
    }
}
