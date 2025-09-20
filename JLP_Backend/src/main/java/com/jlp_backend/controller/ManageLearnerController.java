package com.jlp_backend.controller;

import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.ManageLearnerResponse;
import com.jlp_backend.entity.User;
import com.jlp_backend.service.ManageLearnerService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/admin/manage-learner")
@RequiredArgsConstructor
public class ManageLearnerController {
    private final ManageLearnerService manageLearnerService;

    // Get all learners
    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<ManageLearnerResponse>>> getAllLearner(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        List<User> users = manageLearnerService.getAllLearner(userId);
        try {
            return ResponseEntity.ok(new ApiResponse<>(true, "Get all learners successfully", ManageLearnerResponse.fromListUser(users)));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, "Get all learners failed", null));
        }
    }

    // Lock/unlock learner by ID
    @PostMapping("/lock-learner")
    public ResponseEntity<ApiResponse<String>> deleteLearner(@RequestParam String userId) {
        System.out.println("Lock learner with ID: " + userId);
        try {
            manageLearnerService.lockLearner(userId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Lock learner successfully", null));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(new ApiResponse<>(false, "Lỗi server: " + e.getMessage(), null));
        }
    }

    // Update learner by ID
    @PutMapping(value = "/update/{userId}", consumes = {"multipart/form-data"})
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ManageLearnerResponse>> updateLearner(
            @PathVariable String userId,
            @Valid @RequestPart("user") User updatedUser,
            @RequestPart(value = "avatar", required = false) MultipartFile avMultipartFile) {
        if (isUserEmpty(updatedUser) && (avMultipartFile == null || avMultipartFile.isEmpty())) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(false, "At least one field or avatar file must be provided", null));
        }
        try {
            User user = manageLearnerService.updateLearner(userId, updatedUser, avMultipartFile);
            ManageLearnerResponse response = ManageLearnerResponse.fromListUser(List.of(user)).getFirst();
            return ResponseEntity.ok(new ApiResponse<>(true, "Update learner successfully", response));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    private boolean isUserEmpty(User user) {
        return user.getFirstName() == null &&
                user.getLastName() == null &&
                user.getGender() == null &&
                user.getPhoneNumber() == null &&
                user.getAddress() == null &&
                user.getCountry() == null &&
                user.getEmail() == null &&
                user.getAvatar() == null;
    }
}
