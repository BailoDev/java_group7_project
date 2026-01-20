package com.student.management.api.service;

import com.student.management.api.dto.CourseDTO;
import com.student.management.api.entity.Course;
import com.student.management.api.exception.DuplicateResourceException;
import com.student.management.api.exception.ResourceNotFoundException;
import com.student.management.api.repository.CourseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    public Course getCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
    }

    @Transactional
    public Course createCourse(CourseDTO courseDTO) {
        // Check if course code already exists
        if (courseRepository.existsByCourseCode(courseDTO.getCourseCode())) {
            throw new DuplicateResourceException("Course code already exists: " + courseDTO.getCourseCode());
        }

        Course course = new Course();
        course.setCourseName(courseDTO.getCourseName());
        course.setCourseCode(courseDTO.getCourseCode());
        course.setCreditHours(courseDTO.getCreditHours());

        return courseRepository.save(course);
    }

    @Transactional
    public Course updateCourse(Long id, CourseDTO courseDTO) {
        Course course = getCourseById(id);

        // Check if course code is being changed and if new code already exists
        if (!course.getCourseCode().equals(courseDTO.getCourseCode()) &&
                courseRepository.existsByCourseCode(courseDTO.getCourseCode())) {
            throw new DuplicateResourceException("Course code already exists: " + courseDTO.getCourseCode());
        }

        course.setCourseName(courseDTO.getCourseName());
        course.setCourseCode(courseDTO.getCourseCode());
        course.setCreditHours(courseDTO.getCreditHours());

        return courseRepository.save(course);
    }

    @Transactional
    public void deleteCourse(Long id) {
        Course course = getCourseById(id);

        // Check if course has enrollments before deleting
        if (!course.getEnrollments().isEmpty()) {
            throw new IllegalStateException("Cannot delete course with existing enrollments");
        }

        courseRepository.delete(course);
    }
}