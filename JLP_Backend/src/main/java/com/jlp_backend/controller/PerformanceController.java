package com.jlp_backend.controller;

import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.KeyMetricsResponse;
import com.jlp_backend.dto.response.OverallPerformanceResponse;
import com.jlp_backend.dto.response.StrengthsWeaknessesResponse;
import com.jlp_backend.service.PerformanceService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/performance")
@RequiredArgsConstructor
public class PerformanceController {
    private final PerformanceService performanceService;

    // Overall Performance
    @GetMapping("/overall/{roomId}")
    public ResponseEntity<ApiResponse<OverallPerformanceResponse>> getOverallPerformance(HttpServletRequest request, @PathVariable String roomId) {
        request.getAttribute("userId");
        OverallPerformanceResponse result = performanceService.getOverallPerformance(roomId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Overall performance fetched successfully", result));
    }

    // Key Metrics
    @GetMapping("/key-metrics/{roomId}")
    public ResponseEntity<ApiResponse<KeyMetricsResponse>> getKeyMetrics(HttpServletRequest request, @PathVariable String roomId) {
        request.getAttribute("userId");
        KeyMetricsResponse result = performanceService.getKeyMetrics(roomId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Key metrics fetched successfully", result));
    }

    // Strengths & Weaknesses
    @GetMapping("/strengths-weaknesses/{roomId}")
    public ResponseEntity<ApiResponse<StrengthsWeaknessesResponse>> getStrengthsAndWeaknesses(HttpServletRequest request, @PathVariable String roomId) {
        request.getAttribute("userId");
        StrengthsWeaknessesResponse result = performanceService.getStrengthsAndWeaknesses(roomId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Strengths and weaknesses fetched successfully", result));
    }
}
