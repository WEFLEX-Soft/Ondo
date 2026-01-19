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
public class User {

    @Id
    @Column(nullable = false, updatable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = false, name = "\"role\"")
    private String role;

    @Column(length = 20)
    private String phoneNumber;

    @Column(nullable = false)
    private OffsetDateTime createdAt;

    @Column(nullable = false)
    private OffsetDateTime updatedAt;

    @OneToMany(mappedBy = "user")
    private Set<AuthAccounts> userAuthAccountses = new HashSet<>();

    @OneToMany(mappedBy = "teacher")
    private Set<ClassTeacher> teacherClassTeachers = new HashSet<>();

    @OneToMany(mappedBy = "user")
    private Set<UserClass> userUserClasses = new HashSet<>();

    @OneToMany(mappedBy = "parent")
    private Set<ParentStudent> parentParentStudents = new HashSet<>();

    @OneToMany(mappedBy = "student")
    private Set<ParentStudent> studentParentStudents = new HashSet<>();

    @OneToMany(mappedBy = "teacher")
    private Set<Record> teacherRecords = new HashSet<>();


    @OneToMany(mappedBy = "student")
    private Set<Record> studentRecords = new HashSet<>();

    @OneToMany(mappedBy = "parent")
    private Set<Record> parentRecords = new HashSet<>();

    @OneToMany(mappedBy = "student")
    private Set<AiJob> studentAiJobs = new HashSet<>();

    @OneToMany(mappedBy = "requestedBy")
    private Set<AiJob> requestedByAiJobs = new HashSet<>();

    public Long getId() {
        return id;
    }

    public void setId(final Long id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(final String email) {
        this.email = email;
    }

    public String getName() {
        return name;
    }

    public void setName(final String name) {
        this.name = name;
    }

    public String getRole() {
        return role;
    }

    public void setRole(final String role) {
        this.role = role;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(final String phoneNumber) {
        this.phoneNumber = phoneNumber;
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

    public Set<AuthAccounts> getUserAuthAccountses() {
        return userAuthAccountses;
    }

    public void setUserAuthAccountses(final Set<AuthAccounts> userAuthAccountses) {
        this.userAuthAccountses = userAuthAccountses;
    }

    public Set<ClassTeacher> getTeacherClassTeachers() {
        return teacherClassTeachers;
    }

    public void setTeacherClassTeachers(final Set<ClassTeacher> teacherClassTeachers) {
        this.teacherClassTeachers = teacherClassTeachers;
    }

    public Set<UserClass> getUserUserClasses() {
        return userUserClasses;
    }

    public void setUserUserClasses(final Set<UserClass> userUserClasses) {
        this.userUserClasses = userUserClasses;
    }

    public Set<ParentStudent> getParentParentStudents() {
        return parentParentStudents;
    }

    public void setParentParentStudents(final Set<ParentStudent> parentParentStudents) {
        this.parentParentStudents = parentParentStudents;
    }

    public Set<ParentStudent> getStudentParentStudents() {
        return studentParentStudents;
    }

    public void setStudentParentStudents(final Set<ParentStudent> studentParentStudents) {
        this.studentParentStudents = studentParentStudents;
    }

    public Set<Record> getTeacherRecords() {
        return teacherRecords;
    }

    public void setTeacherRecords(final Set<Record> teacherRecords) {
        this.teacherRecords = teacherRecords;
    }

    public Set<Record> getStudentRecords() {
        return studentRecords;
    }

    public void setStudentRecords(final Set<Record> studentRecords) {
        this.studentRecords = studentRecords;
    }

    public Set<Record> getParentRecords() {
        return parentRecords;
    }

    public void setParentRecords(final Set<Record> parentRecords) {
        this.parentRecords = parentRecords;
    }

    public Set<AiJob> getStudentAiJobs() {
        return studentAiJobs;
    }

    public void setStudentAiJobs(final Set<AiJob> studentAiJobs) {
        this.studentAiJobs = studentAiJobs;
    }

    public Set<AiJob> getRequestedByAiJobs() {
        return requestedByAiJobs;
    }

    public void setRequestedByAiJobs(final Set<AiJob> requestedByAiJobs) {
        this.requestedByAiJobs = requestedByAiJobs;
    }

}
