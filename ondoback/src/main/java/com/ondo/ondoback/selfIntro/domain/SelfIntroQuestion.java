package com.ondo.ondoback.selfIntro.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import com.ondo.ondoback.classroom.domain.Classroom;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "self_intro_question",
        indexes = {
                @Index(name = "idx_siq_classroom_active_order", columnList = "classroom_id, active, order_no")
        },
        uniqueConstraints = {
                @UniqueConstraint(name = "uq_siq_classroom_order", columnNames = {"classroom_id", "order_no"})
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SelfIntroQuestion extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // classroom_id FK
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "classroom_id", nullable = false)
    private Classroom classroom;

    @Column(nullable = false, length = 255)
    private String content;

    @Column(name = "order_no", nullable = false)
    private Integer orderNo;

    @Column(nullable = false)
    private Boolean active = true;

    private SelfIntroQuestion(Classroom classroom, String content, Integer orderNo) {
        this.classroom = classroom;
        this.content = content;
        this.orderNo = orderNo;
        this.active = true;
    }

    public static SelfIntroQuestion of(Classroom classroom, String content, Integer orderNo) {
        return new SelfIntroQuestion(classroom, content, orderNo);
    }

    public void updateContent(String content) {
        this.content = content;
    }

    public void deactivate() {
        this.active = false;
    }

    public void activate() {
        this.active = true;
    }

    public void updateOrderNo(Integer orderNo) {
        this.orderNo = orderNo;
    }

    public void update(String content, Integer orderNo) {
        this.content = content;
        this.orderNo = orderNo;
    }

    public void update(String content) {
        this.content = content;
    }
}
