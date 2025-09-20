package com.jlp_backend.controller;

import com.jlp_backend.dto.request.QuestionRequest;
import com.jlp_backend.dto.request.UpdateQuestionRequest;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.QuestionsResponse;
import com.jlp_backend.dto.response.QuestionResponse;
import com.jlp_backend.dto.response.QuestionStatsResponse;
import com.jlp_backend.entity.exam.Question;
import com.jlp_backend.service.QuestionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.multipart.MultipartHttpServletRequest;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/questions")
@RequiredArgsConstructor
public class QuestionController {
    private final Logger logger = LoggerFactory.getLogger(QuestionController.class);
    private final QuestionService questionService;

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<String>> importQuestions(
            @RequestPart("data") @Valid QuestionRequest request,
            HttpServletRequest httpServletRequest) {

        String userId = (String) httpServletRequest.getAttribute("userId");

        // Ensure the request is a multipart request
        if (!(httpServletRequest instanceof MultipartHttpServletRequest multipartRequest)) {
            throw new IllegalStateException("Request is not a multipart request");
        }

        // Prepare maps to hold audio and image files for each question
        Map<Integer, MultipartFile> audioFiles = new HashMap<>();
        Map<Integer, MultipartFile> imageFiles = new HashMap<>();

        // Iterate through the questions to extract audio and image files
        for (int i = 0; i < request.getQuestions().size(); i++) {
            MultipartFile audioFile = multipartRequest.getFile("question_" + i + "_audio");
            if (audioFile != null && !audioFile.isEmpty()) {
                audioFiles.put(i, audioFile);
            }

            MultipartFile imageFile = multipartRequest.getFile("question_" + i + "_image");
            if (imageFile != null && !imageFile.isEmpty()) {
                imageFiles.put(i, imageFile);
            }
        }

        questionService.importQuestions(request, audioFiles, imageFiles, userId);

        return ResponseEntity.ok(new ApiResponse<>(true, "Questions imported successfully", null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<QuestionResponse>> getQuestionById(@PathVariable String id) {
        QuestionResponse response = questionService.getQuestionBlockById(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Question found successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<QuestionsResponse>>> getAllQuestionsByTeacher(
            HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID extracted from token: {}", userId);
        List<QuestionsResponse> questions = questionService.getAllQuestionsByTeacher(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get all questions successfully!", questions));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Question>> updateQuestionWithAnswers(
            @PathVariable String id, HttpServletRequest httpServletRequest,
            @ModelAttribute @Valid UpdateQuestionRequest updateQuestionRequest) throws IOException {
        httpServletRequest.getAttribute("userId");
        questionService.updateQuestionWithAnswers(id, updateQuestionRequest);

        return ResponseEntity.ok(new ApiResponse<>(true, "Question updated successfully", null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteQuestion(@PathVariable String id, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        questionService.deleteQuestion(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Question deleted successfully.", null));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<QuestionStatsResponse>> getQuestionStats(
            HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID extracted from token: {}", userId);
        QuestionStatsResponse questionStatsResponse = questionService.getQuestionStats(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get question stats successfully!", questionStatsResponse));
    }
}