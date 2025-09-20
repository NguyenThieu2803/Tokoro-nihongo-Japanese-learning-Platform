package com.jlp_backend.controller;

import com.jlp_backend.dto.request.FeedbackRequest;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.FeedbackResponse;
import com.jlp_backend.service.FeedbackService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/feedbacks")
@RequiredArgsConstructor
public class FeedbackController {
    private final FeedbackService feedbackService;

    // Endpoint to get average rating by teacher
    @GetMapping("/average-rating/{teacherId}")
    public ResponseEntity<ApiResponse<Double>> getAverageRatingByTeacher(@PathVariable String teacherId) {
        double averageRating = feedbackService.getAverageRatingByTeacher(teacherId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Average rating retrieved successfully", averageRating));
    }
    // Endpoint to create feedback from learner to course of teacher
     @PostMapping("/{roomId}")
     public ResponseEntity<ApiResponse<String>> createFeedback(@PathVariable String roomId, @Valid @RequestBody FeedbackRequest request, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId"); // Fixed to capture userId
        feedbackService.createFeedback(request, roomId, userId); // Pass userId to service
        return ResponseEntity.ok(new ApiResponse<>(true, "Feedback created successfully", null));
    }

    // Endpoint to update feedback
    @PutMapping("/{feedbackId}")
    public ResponseEntity<ApiResponse<String>> updateFeedback(@PathVariable String feedbackId, @Valid @RequestBody FeedbackRequest request, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        feedbackService.updateFeedback(userId, feedbackId, request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Feedback updated successfully", null));
    }

    // Endpoint to delete feedback
    @DeleteMapping("/{feedbackId}")
    public ResponseEntity<ApiResponse<String>> deleteFeedback(@PathVariable String feedbackId, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        feedbackService.deleteFeedback(userId, feedbackId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Feedback deleted successfully", null));
    }

    // Endpoint to get all feedback by teacher from public
    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<ApiResponse<List<FeedbackResponse>>> getAllFeedbackByTeacher(@PathVariable String teacherId) {
        List<FeedbackResponse> feedbackList = feedbackService.getAllFeedbackByTeacher(teacherId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Feedback retrieved successfully", feedbackList));
    }
    // Endpoint to get all feedback by learner
    @GetMapping("/learner/{roomId}")
    public ResponseEntity<ApiResponse<List<FeedbackResponse>>> getAllFeedbackByLearner(@PathVariable String roomId, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        List<FeedbackResponse> feedbackList = feedbackService.getAllFeedbackByLearner(roomId, userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Feedback retrieved successfully", feedbackList));
    }
}
