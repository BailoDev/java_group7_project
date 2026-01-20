package com.student.management.api.dto;

import jakarta.validation.constraints.*;

public class EnrollmentDTO {

    @NotNull(message = "Student ID is required")
    private Long studentId;

    @NotNull(message = "Course ID is required")
    private Long courseId;

    @Pattern(regexp = "^[A-F][+-]?$|^[A-D][+-]?$|^W$|^I$", message = "Grade must be A-F with optional +/-, or W (Withdrawn), or I (Incomplete)")
    private String grade;

    // Constructors
    public EnrollmentDTO() {
    }

    public EnrollmentDTO(Long studentId, Long courseId, String grade) {
        this.studentId = studentId;
        this.courseId = courseId;
        this.grade = grade;
    }

    // Getters & Setters
    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getGrade() {
        return grade;
    }

    public void setGrade(String grade) {
        this.grade = grade;
    }
}