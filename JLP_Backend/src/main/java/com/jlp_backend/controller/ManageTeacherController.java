package com.jlp_backend.controller;

import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.entity.User;
import com.jlp_backend.service.ManageLearnerService;
import com.jlp_backend.service.TeacherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@PreAuthorize("hasRole('ADMIN')")
@RequestMapping("/admin/manage-teacher")
@RequiredArgsConstructor
public class ManageTeacherController {
    private final TeacherService teacherService;
    private final ManageLearnerService manageLearnerService;



    // Lock/unlock teacher by ID
    @PostMapping("/lock-teacher")
    public ResponseEntity<ApiResponse<String>> deleteLearner(@RequestParam String techerId) {
        System.out.println("Lock teacher with ID: " + techerId);
//        lấy userId từ techerId
        User User = teacherService.getUserByTeacherId(techerId);
        try {
            manageLearnerService.lockLearner(User.getUserId());
            return ResponseEntity.ok(new ApiResponse<>(true, "Lock teacher successfully", null));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(new ApiResponse<>(false, "Lỗi server: " + e.getMessage(), null));
        }
    }

}
