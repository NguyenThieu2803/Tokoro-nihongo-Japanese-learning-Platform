package com.jlp_backend.controller;

import com.jlp_backend.dto.request.SubmissionRequest;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.SubmissionResultResponse;
import com.jlp_backend.service.interfaces.LearnerExamService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/learner/exams/submission")
public class LearnerExamSubmissionController {

    private final LearnerExamService learnerExamService;

    @PostMapping("/start/{examId}")
    public ResponseEntity<ApiResponse<SubmissionResultResponse>> startSubmission(@PathVariable String examId, HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");
        SubmissionResultResponse response = learnerExamService.startSubmission(userId, examId);
        return ResponseEntity.ok(new ApiResponse<>(true,"Start Successfully ",response));
    }

    @GetMapping("/resume/{submissionId}")
    public ResponseEntity<ApiResponse<SubmissionResultResponse>> resumeSubmission(@PathVariable String submissionId,HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");

        SubmissionResultResponse response = learnerExamService.resumeSubmission(userId, submissionId);
        return ResponseEntity.ok(new ApiResponse<>(true,"Resume Successfully ",response));
    }

    @PostMapping("/save-progress")
    public ResponseEntity<ApiResponse<SubmissionResultResponse>> saveProgress(@RequestBody SubmissionRequest submissionRequest,HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");

        SubmissionResultResponse response = learnerExamService.saveProgress(submissionRequest, userId);
        return ResponseEntity.ok(new ApiResponse<>(true,"Save Progress successfully ",response));
    }
}