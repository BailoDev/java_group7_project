package com.student.management.api.service;

import com.student.management.api.dto.EnrollmentDTO;
import com.student.management.api.entity.Enrollment;
import com.student.management.api.entity.Student;
import com.student.management.api.entity.Course;
import com.student.management.api.exception.DuplicateResourceException;
import com.student.management.api.exception.ResourceNotFoundException;
import com.student.management.api.exception.ValidationException;
import com.student.management.api.repository.EnrollmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final StudentService studentService;
    private final CourseService courseService;

    public EnrollmentService(EnrollmentRepository enrollmentRepository,
            StudentService studentService,
            CourseService courseService) {
        this.enrollmentRepository = enrollmentRepository;
        this.studentService = studentService;
        this.courseService = courseService;
    }

    public List<Enrollment> getAllEnrollments() {
        return enrollmentRepository.findAll();
    }

    public Enrollment getEnrollmentById(Long id) {
        return enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment", "id", id));
    }

    public List<Enrollment> getEnrollmentsByStudentId(Long studentId) {
        // Verify student exists
        studentService.getStudentById(studentId);
        return enrollmentRepository.findByStudentId(studentId);
    }

    public List<Enrollment> getEnrollmentsByCourseId(Long courseId) {
        // Verify course exists
        courseService.getCourseById(courseId);
        return enrollmentRepository.findByCourseId(courseId);
    }

    @Transactional
    public Enrollment createEnrollment(EnrollmentDTO enrollmentDTO) {
        Student student = studentService.getStudentById(enrollmentDTO.getStudentId());
        Course course = courseService.getCourseById(enrollmentDTO.getCourseId());

        // Check if student is already enrolled in this course
        if (enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), course.getId())) {
            throw new DuplicateResourceException(
                    String.format("Student %s is already enrolled in course %s",
                            student.getName(), course.getCourseName()));
        }

        // Business rule: Check if student has exceeded credit limit (optional)
        checkCreditLimit(student, course);

        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setGrade(enrollmentDTO.getGrade());

        return enrollmentRepository.save(enrollment);
    }

    @Transactional
    public Enrollment updateEnrollment(Long id, EnrollmentDTO enrollmentDTO) {
        Enrollment enrollment = getEnrollmentById(id);

        // Only allow updating the grade
        enrollment.setGrade(enrollmentDTO.getGrade());

        return enrollmentRepository.save(enrollment);
    }

    @Transactional
    public void deleteEnrollment(Long id) {
        Enrollment enrollment = getEnrollmentById(id);
        enrollmentRepository.delete(enrollment);
    }

    private void checkCreditLimit(Student student, Course newCourse) {
        // Optional: Implement credit limit check
        // Example: Student cannot exceed 18 credit hours
        int currentCredits = enrollmentRepository.findByStudentId(student.getId())
                .stream()
                .mapToInt(enrollment -> enrollment.getCourse().getCreditHours())
                .sum();

        if (currentCredits + newCourse.getCreditHours() > 18) {
            throw new ValidationException(
                    String.format("Student cannot exceed 18 credit hours. Current: %d, New course: %d",
                            currentCredits, newCourse.getCreditHours()));
        }
    }
}