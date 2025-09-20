package com.jlp_backend.controller;

import com.jlp_backend.dto.request.ExamRequest;
import com.jlp_backend.dto.request.LearnerExamRequest;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.ExamResponse;
import com.jlp_backend.dto.response.LearnerExamResponse;
import com.jlp_backend.dto.response.ExamsResponse;
import com.jlp_backend.service.ExamService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/exams")
@RequiredArgsConstructor
public class ExamController {
    private final Logger logger = LoggerFactory.getLogger(ExamController.class);
    private final ExamService examService;

    @PostMapping("/generate-exam")
    public ResponseEntity<ApiResponse<Void>> generateExam(@RequestBody ExamRequest request, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID extracted from token: {}", userId);
        boolean isSucceed = examService.generateExam(request, userId);
        if (!isSucceed) {
            return ResponseEntity.ok(new ApiResponse<>(false, "Generate exam failed", null));
        }
        return ResponseEntity.ok(new ApiResponse<>(true, "Exam created successfully", null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ExamResponse>> getExamById(@PathVariable String id, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        ExamResponse examResponse = examService.getExamById(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Exam fetched successfully", examResponse));
    }

    @GetMapping("")
    public ResponseEntity<ApiResponse<List<ExamsResponse>>> getExamByTeacher(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID extracted from token: {}", userId);
        List<ExamsResponse> exams = examService.getExamsByTeacher(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get all exams successfully!", exams));
    }

    @GetMapping("/learner/{roomId}")
    public ResponseEntity<ApiResponse<List<ExamsResponse>>> getExamByLearner(@PathVariable String roomId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        List<ExamsResponse> exams = examService.getExamsByLearner(roomId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get all exams successfully!", exams));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteExamById(@PathVariable String id, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        examService.deleteExam(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Delete exam successfully!", null));
    }

    @PostMapping("/assign/{roomId}")
    public ResponseEntity<ApiResponse<LearnerExamResponse>> assignExamToLearner(
            @PathVariable String roomId, HttpServletRequest httpServletRequest,
            @RequestBody LearnerExamRequest learnerExamRequest) {
        httpServletRequest.getAttribute("userId");
        try {
            logger.info("Assigning room: {}", roomId);
            logger.info("Assigning exam to learner: {}", learnerExamRequest);

            LearnerExamResponse response = examService.assignExamToLearner(roomId, learnerExamRequest);

            return ResponseEntity.ok(new ApiResponse<>(
                    true,
                    "Exam successfully assigned to learner",
                    response));
        } catch (IllegalStateException e) {
            logger.warn("Assignment conflict: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("Error assigning exam: {}", e.getMessage());
            return ResponseEntity.status(500)
                    .body(new ApiResponse<>(false, "Failed to assign exam: " + e.getMessage(), null));
        }
    }

    @DeleteMapping("/revoke/{roomId}/{examId}")
    public ResponseEntity<ApiResponse<Void>> revokeExamFromLearner(@PathVariable String roomId, @PathVariable String examId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        examService.revokeExamFromLearner(roomId, examId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Exam revoked successfully", null));
    }

}
