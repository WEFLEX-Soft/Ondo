package com.ondo.ondoback.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.Set;


@Entity
public class Classs {

    @Id
    @Column(nullable = false, updatable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer year;

    @Column
    private Integer grade;

    @Column
    private Integer section;

    @Column(nullable = false)
    private OffsetDateTime createdAt;

    @OneToMany(mappedBy = "classs")
    private Set<ClassTeacher> classClassTeachers = new HashSet<>();

    @OneToMany(mappedBy = "classs")
    private Set<UserClass> classUserClasses = new HashSet<>();

    public Long getId() {
        return id;
    }

    public void setId(final Long id) {
        this.id = id;
    }

    public Integer getYear() {
        return year;
    }

    public void setYear(final Integer year) {
        this.year = year;
    }

    public Integer getGrade() {
        return grade;
    }

    public void setGrade(final Integer grade) {
        this.grade = grade;
    }

    public Integer getSection() {
        return section;
    }

    public void setSection(final Integer section) {
        this.section = section;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(final OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Set<ClassTeacher> getClassClassTeachers() {
        return classClassTeachers;
    }

    public void setClassClassTeachers(final Set<ClassTeacher> classClassTeachers) {
        this.classClassTeachers = classClassTeachers;
    }

    public Set<UserClass> getClassUserClasses() {
        return classUserClasses;
    }

    public void setClassUserClasses(final Set<UserClass> classUserClasses) {
        this.classUserClasses = classUserClasses;
    }

}
