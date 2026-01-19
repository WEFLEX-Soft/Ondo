package com.ondo.ondoback.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.Set;


@Entity
public class Record {

    @Id
    @Column(nullable = false, updatable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String recordType;

    @Column(nullable = false, columnDefinition = "longtext")
    private String content;

    @Column(nullable = false)
    private String status;

    @Column
    private OffsetDateTime occurredAt;

    @Column(nullable = false)
    private OffsetDateTime createdAt;

    @Column(nullable = false)
    private OffsetDateTime updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id", nullable = false)
    private User teacher;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private User parent;

    @OneToMany(mappedBy = "record")
    private Set<RecordFile> recordRecordFiles = new HashSet<>();

    @OneToMany(mappedBy = "record")
    private Set<AiJob> recordAiJobs = new HashSet<>();

    @OneToMany(mappedBy = "record")
    private Set<OcrResult> recordOcrResults = new HashSet<>();

    public Long getId() {
        return id;
    }

    public void setId(final Long id) {
        this.id = id;
    }

    public String getRecordType() {
        return recordType;
    }

    public void setRecordType(final String recordType) {
        this.recordType = recordType;
    }

    public String getContent() {
        return content;
    }

    public void setContent(final String content) {
        this.content = content;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(final String status) {
        this.status = status;
    }

    public OffsetDateTime getOccurredAt() {
        return occurredAt;
    }

    public void setOccurredAt(final OffsetDateTime occurredAt) {
        this.occurredAt = occurredAt;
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

    public User getTeacher() {
        return teacher;
    }

    public void setTeacher(final User teacher) {
        this.teacher = teacher;
    }

    public User getStudent() {
        return student;
    }

    public void setStudent(final User student) {
        this.student = student;
    }

    public User getParent() {
        return parent;
    }

    public void setParent(final User parent) {
        this.parent = parent;
    }

    public Set<RecordFile> getRecordRecordFiles() {
        return recordRecordFiles;
    }

    public void setRecordRecordFiles(final Set<RecordFile> recordRecordFiles) {
        this.recordRecordFiles = recordRecordFiles;
    }

    public Set<AiJob> getRecordAiJobs() {
        return recordAiJobs;
    }

    public void setRecordAiJobs(final Set<AiJob> recordAiJobs) {
        this.recordAiJobs = recordAiJobs;
    }

    public Set<OcrResult> getRecordOcrResults() {
        return recordOcrResults;
    }

    public void setRecordOcrResults(final Set<OcrResult> recordOcrResults) {
        this.recordOcrResults = recordOcrResults;
    }

}
