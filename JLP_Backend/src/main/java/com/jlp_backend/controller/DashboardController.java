package com.jlp_backend.controller;


import com.jlp_backend.dto.response.*;
import com.jlp_backend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@RequestMapping("/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;

    // api for overview
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<OverviewResponse>> getOverview() {
        OverviewResponse overviewResponse = dashboardService.getOverview();
        return ResponseEntity.ok(new ApiResponse<>(true, "Overview data retrieved successfully", overviewResponse));
    }

    // api for top teachers
    @GetMapping("/top-teachers")
    public ResponseEntity<ApiResponse<List<TopTeacherResponse>>> getTopTeachers() {
        List<TopTeacherResponse> topTeachers = dashboardService.getTopTeachers();
        return ResponseEntity.ok(new ApiResponse<>(true, "Top teachers data retrieved successfully", topTeachers));
    }

    // api for top courses
    @GetMapping("/top-courses")
    public ResponseEntity<ApiResponse<List<TopCourseResponse>>> getTopCourses() {
        List<TopCourseResponse> topCourses = dashboardService.getTopCourses(); // Assuming the same method for demonstration
        return ResponseEntity.ok(new ApiResponse<>(true, "Top courses data retrieved successfully", topCourses));
    }

    // api for recently transactions
    @GetMapping("/recent-transactions")
    public ResponseEntity<ApiResponse<List<RecentTransaction>>> getRecentTransactions() {
        List<RecentTransaction> recentTransactions = dashboardService.getRecentTransactions();
        return ResponseEntity.ok(new ApiResponse<>(true, "Recent transactions data retrieved successfully", recentTransactions));
    }

    // api for enrollment activity chart
    @GetMapping("/enrollment-activity")
    public ResponseEntity<ApiResponse<List<CourseEnrollmentActivityResponse>>> getEnrollmentActivity() {
        List<CourseEnrollmentActivityResponse> enrollmentActivity = dashboardService.getEnrollmentActivity();
        return ResponseEntity.ok(new ApiResponse<>(true, "Enrollment activity data retrieved successfully", enrollmentActivity));
    }

    // api for revenue chart
    @GetMapping("/revenue")
    public ResponseEntity<ApiResponse<List<RevenueResponse>>> getRevenue() {
        List<RevenueResponse> revenue = dashboardService.getRevenue();
        return ResponseEntity.ok(new ApiResponse<>(true, "Revenue data retrieved successfully", revenue));
    }
}
