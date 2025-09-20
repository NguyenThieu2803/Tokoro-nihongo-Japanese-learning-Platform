package com.jlp_backend.controller;


import com.jlp_backend.dto.request.SubmissionRequest;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.LearnerExamResponse;
import com.jlp_backend.dto.response.SubmissionResultResponse;
import com.jlp_backend.dto.response.SubmissionsResponse;
import com.jlp_backend.exception.ResourceNotFoundException;
import com.jlp_backend.service.interfaces.LearnerExamService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/learner/exams")
public class LearnerExamController {
    private final Logger logger = LoggerFactory.getLogger(LearnerExamController.class);
    private final LearnerExamService learnerExamService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<LearnerExamResponse>>> getAvailableExams(HttpServletRequest request) {
        try {
            String userId = (String) request.getAttribute("userId");
            logger.info("User ID extracted from token: {}", userId);
            List<LearnerExamResponse> exams = learnerExamService.getAvailableExams(userId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Get all exams successfully!", exams));
        } catch (IllegalArgumentException | IllegalStateException e) {
            logger.error("Invalid request: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Error fetching exams: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                    .body(new ApiResponse<>(false, "Failed to retrieve exams: " + e.getMessage(), null));
        }
    }

    @GetMapping("/room-exams")
    public ResponseEntity<ApiResponse<List<LearnerExamResponse>>> getAvailableRoomExams(
            @RequestParam String roomId,
            HttpServletRequest request) {
        try {
            String userId = (String) request.getAttribute("userId");
            List<LearnerExamResponse> exams = learnerExamService.getRoomExams(userId,roomId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Get all exams successfully!", exams));
        } catch (IllegalArgumentException | IllegalStateException e) {
            logger.error("Invalid request: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Error fetching exams: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                    .body(new ApiResponse<>(false, "Failed to retrieve exams: " + e.getMessage(), null));
        }
    }
    @GetMapping("/{examId}")
    public ResponseEntity<ApiResponse<LearnerExamResponse>> getExamDetails(
            @PathVariable String examId,
            HttpServletRequest request) {
        try {
            String userId = (String) request.getAttribute("userId");
            logger.info("User ID extracted from token: {}", userId);
            if (userId == null || userId.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse<>(false, "User ID is required", null));
            }

            LearnerExamResponse examResponse = learnerExamService.getExamDetails(examId, userId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Get exam details successfully!", examResponse));
        } catch (IllegalArgumentException | IllegalStateException e) {
            logger.error("Invalid request: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Error fetching exam details: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                    .body(new ApiResponse<>(false, "Failed to retrieve exam details: " + e.getMessage(), null));
        }
    }

    // fix this
    @PostMapping("/submit")
    public ResponseEntity<ApiResponse<SubmissionResultResponse>> submitExam(@RequestBody SubmissionRequest submissionRequest, HttpServletRequest request) {
        try {
            String userId = (String) request.getAttribute("userId");
            logger.info("User ID extracted from token: {}", userId);
            if (userId == null) {
                return ResponseEntity.badRequest().body(new ApiResponse<>(false, "User not found!", null));
            }
            SubmissionResultResponse submissionResultResponse = learnerExamService.submitExam(submissionRequest, userId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Submission completed successfully!", submissionResultResponse));
        } catch (Exception e) {
            logger.error("Error: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, "Error: " + e.getMessage(), null));
        }
    }

    @GetMapping("/history-submission")
    public ResponseEntity<ApiResponse<List<SubmissionResultResponse>>> getHistorySubmission(HttpServletRequest request) {
        try {
            String userId = (String) request.getAttribute("userId");
            logger.info("User ID extracted from token: {}", userId);
            if (userId == null) {
                return ResponseEntity.badRequest().body(new ApiResponse<>(false, "User not found!", null));
            }
            List<SubmissionResultResponse> submissionResultResponses = learnerExamService.getSubmissionHistory(userId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Get all submission history successfully!", submissionResultResponses));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Error fetching exams: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                    .body(new ApiResponse<>(false, "Failed to retrieve exams: " + e.getMessage(), null));
        }
    }

    // fix this
    @GetMapping("/history-submission/{submissionId}")
    public ResponseEntity<ApiResponse<SubmissionResultResponse>> getHistorySubmissionById(@PathVariable String submissionId, HttpServletRequest request) {
        try {
            String userId = (String) request.getAttribute("userId");
            logger.info("User ID extracted from token: {}", userId);
            if (userId == null) {
                return ResponseEntity.badRequest().body(new ApiResponse<>(false, "User not found!", null));
            }
            SubmissionResultResponse submissionResultResponse = learnerExamService.getSubmissionDetails(submissionId, userId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Get submission history by ID successfully!", submissionResultResponse));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Error fetching exams: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                    .body(new ApiResponse<>(false, "Failed to retrieve exams: " + e.getMessage(), null));
        }
    }

    @GetMapping("/{examId}/submission")
    public ResponseEntity<ApiResponse<SubmissionResultResponse>> getSubmissionByExam(
            @PathVariable String examId, HttpServletRequest request) {
        try {
            String userId = (String) request.getAttribute("userId");
            logger.info("User ID extracted from token: {}", userId);
            if (userId == null) {
                return ResponseEntity.badRequest().body(new ApiResponse<>(false, "User not found!", null));
            }
            SubmissionResultResponse submissionResultResponse =
                    learnerExamService.getSubmissionByExamAndLearner(examId, userId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Submission details retrieved successfully!",
                    submissionResultResponse));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Error retrieving submission: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                    .body(new ApiResponse<>(false, "Failed to retrieve submission: " + e.getMessage(), null));
        }
    }

    @GetMapping("/{roomId}/submissions")
    public ResponseEntity<ApiResponse<List<SubmissionsResponse>>> getAllSubmissionsByRoom(@PathVariable String roomId, HttpServletRequest request) {
        request.getAttribute("userId");
        List<SubmissionsResponse> submissionsResponses = learnerExamService.getAllSubmissionsByRoom(roomId);
        if (submissionsResponses.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(false, "No submissions found for this room", null));
        } else {
            return ResponseEntity.ok(new ApiResponse<>(true, "Submissions retrieved successfully", submissionsResponses));
        }
    }

    @GetMapping("/submission/{submissionId}")
    public ResponseEntity<ApiResponse<SubmissionResultResponse>> getSubmissionById(
            @PathVariable String submissionId, HttpServletRequest request) {
        String userId = (String)request.getAttribute("userId");
        try {
            SubmissionResultResponse submissionResultResponse =
                    learnerExamService.getSubmissionById(userId,submissionId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Submission details retrieved successfully!",
                    submissionResultResponse));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Error retrieving submission: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                    .body(new ApiResponse<>(false, "Failed to retrieve submission: " + e.getMessage(), null));
        }
    }
}
