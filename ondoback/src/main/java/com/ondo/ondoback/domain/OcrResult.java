package com.ondo.ondoback.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.math.BigDecimal;
import java.time.OffsetDateTime;


@Entity
public class OcrResult {

    @Id
    @Column(nullable = false, updatable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer pageNo;

    @Column(nullable = false, columnDefinition = "longtext")
    private String rawText;

    @Column(columnDefinition = "longtext")
    private String finalText;

    @Column(columnDefinition = "longtext")
    private String tokensJson;

    @Column(precision = 5, scale = 4)
    private BigDecimal avgConfidence;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private OffsetDateTime createdAt;

    @Column(nullable = false)
    private OffsetDateTime updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "record_id", nullable = false)
    private Record record;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id", nullable = false)
    private AiJob job;

    public Long getId() {
        return id;
    }

    public void setId(final Long id) {
        this.id = id;
    }

    public Integer getPageNo() {
        return pageNo;
    }

    public void setPageNo(final Integer pageNo) {
        this.pageNo = pageNo;
    }

    public String getRawText() {
        return rawText;
    }

    public void setRawText(final String rawText) {
        this.rawText = rawText;
    }

    public String getFinalText() {
        return finalText;
    }

    public void setFinalText(final String finalText) {
        this.finalText = finalText;
    }

    public String getTokensJson() {
        return tokensJson;
    }

    public void setTokensJson(final String tokensJson) {
        this.tokensJson = tokensJson;
    }

    public BigDecimal getAvgConfidence() {
        return avgConfidence;
    }

    public void setAvgConfidence(final BigDecimal avgConfidence) {
        this.avgConfidence = avgConfidence;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(final String status) {
        this.status = status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(final OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(final OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Record getRecord() {
        return record;
    }

    public void setRecord(final Record record) {
        this.record = record;
    }

    public AiJob getJob() {
        return job;
    }

    public void setJob(final AiJob job) {
        this.job = job;
    }

}
