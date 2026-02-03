package com.ondo.ondoback.selfIntro.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.student.domain.Student;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "self_intro_answer")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SelfIntroAnswer extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id")
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id")
    private SelfIntroQuestion question;

    @Column(nullable = false, length = 1000)
    private String answer;

    @Column(nullable = false)
    private Boolean active = true;

    private SelfIntroAnswer(Student student, SelfIntroQuestion question, String answer) {
        this.student = student;
        this.question = question;
        this.answer = answer;
        this.active = true;
    }

    public static SelfIntroAnswer of(Student student, SelfIntroQuestion question, String answer) {
        return new SelfIntroAnswer(student, question, answer);
    }

    // 🔥🔥🔥 여기 추가가 핵심 🔥🔥🔥
    public void update(String answer) {
        this.answer = answer;
    }

    public void deactivate() {
        this.active = false;
    }
}
