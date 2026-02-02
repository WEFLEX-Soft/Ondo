package com.ondo.ondoback.observationLog.domain;

import com.ondo.ondoback._global.common.entity.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Getter
@Table(name = "observation_log_history")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ObservationLogHistory extends BaseTimeEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "observation_log_id", nullable = false)
    private ObservationLog observationLog;

    // --- 과거 데이터 스냅샷 ---
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(nullable = false)
    private LocalDate observationDate;

    @Enumerated(EnumType.STRING)
    private ObservationCategory category;

    private Long version;

    public ObservationLogHistory(ObservationLog log) {
        this.observationLog = log;
        this.content = log.getContent();
        this.observationDate = log.getObservationDate();
        this.category = log.getCategory();
        this.version = log.getVersion();
    }
}