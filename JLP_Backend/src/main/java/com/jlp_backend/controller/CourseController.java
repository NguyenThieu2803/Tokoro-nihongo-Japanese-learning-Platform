package com.jlp_backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jlp_backend.dto.request.CourseRequest;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.CourseResponse;
import com.jlp_backend.dto.response.CourseResponseHistory;
import com.jlp_backend.service.CourseService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/courses")
@RequiredArgsConstructor
public class CourseController {
    private final Logger logger = LoggerFactory.getLogger(CourseController.class);
    private final CourseService courseService;

    @PostMapping( consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> createCourse(
            @RequestPart("data") String request,
            @RequestPart(value = "imageFile", required = false) MultipartFile imageFile,
            HttpServletRequest httpServletRequest) throws IOException {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID: {}, CourseRequest: {}", userId, request);
        CourseRequest courseRequest = new ObjectMapper().readValue(request, CourseRequest.class);
        courseRequest.setImageFile(imageFile);
        courseService.createCourse(courseRequest, userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Course created successfully", null));
    }

    @PutMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> updateCourse(
            @RequestPart("data") String request,
            @RequestPart(value = "imageFile", required = false) MultipartFile imageFile,
            HttpServletRequest httpServletRequest) throws IOException {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID: {}, CourseRequest: {}", userId, request);
        CourseRequest courseRequest = new ObjectMapper().readValue(request, CourseRequest.class);
        courseRequest.setImageFile(imageFile);
        courseService.updateCourse(courseRequest, userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Course updated successfully", null));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CourseResponse>>> getAllCourses(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID extracted from token: {}", userId);
        List<CourseResponse> courses = courseService.getAllCourses(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Courses retrieved successfully", courses));
    }

    @GetMapping("/{courseId}")
    public ResponseEntity<ApiResponse<CourseResponse>> getCourseById(
            @PathVariable String courseId,
            HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID extracted from token: {}", userId);
        CourseResponse course = courseService.getCourseById(courseId, userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Course retrieved successfully", course));
    }

    @DeleteMapping("{courseId}")
    public ResponseEntity<ApiResponse<Void>> deleteCourse(@PathVariable String courseId, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID extracted from token: {}", userId);
        courseService.deleteCourse(userId, courseId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Course deleted successfully", null));
    }
    //    show all khóa học đã mua theo room chỉ quyền admin
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/history-course")
    public ResponseEntity<ApiResponse<List<CourseResponseHistory>>> getAllCoursesByRoom(HttpServletRequest httpServletRequest) {
        List<CourseResponseHistory>  courses = courseService.getAllCourses();
        return ResponseEntity.ok(new ApiResponse<>(true, "Courses retrieved successfully", courses));
    }
}
