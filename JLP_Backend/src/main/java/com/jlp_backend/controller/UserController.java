package com.jlp_backend.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jlp_backend.dto.request.UserProfileUpdateRequest;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.UserProfileUpdateResponse;
import com.jlp_backend.service.UserService;
import com.jlp_backend.util.CookieUtil;
import com.jlp_backend.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/user-profile")
    public ResponseEntity<ApiResponse<UserProfileUpdateResponse>> getUserProfile(HttpServletRequest request) {
        request.getAttribute("userId");
        try {
            String token = CookieUtil.getCookieValue(request, "accessToken")
                    .orElseThrow(() -> new RuntimeException("Token not found"));
            String email = JwtUtil.extractEmail(token);
            UserProfileUpdateResponse userProfile = userService.getUserProfile(email);
            return ResponseEntity.ok(new ApiResponse<UserProfileUpdateResponse>(true, "Success", userProfile));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ApiResponse<UserProfileUpdateResponse>(false, e.getMessage(), null));
        }
    }

    @PutMapping("/user-profile")
    public ResponseEntity<ApiResponse<UserProfileUpdateResponse>> updateProfile(@RequestPart("userProfile") String userProfileJson,
                                                                                @RequestPart(value = "avatarFile", required = false) MultipartFile avatarFile,
                                                                                HttpServletRequest request) {
        request.getAttribute("userId");
        try {
            String token = CookieUtil.getCookieValue(request, "accessToken")
                    .orElseThrow(() -> new RuntimeException("Token not found"));
            String email = JwtUtil.extractEmail(token);


            // Chuyển JSON thành object
            ObjectMapper objectMapper = new ObjectMapper();
            UserProfileUpdateRequest userProfileUpdateRequest = objectMapper.readValue(userProfileJson, UserProfileUpdateRequest.class);


            UserProfileUpdateResponse userProfile = userService.updateUserProfile(userProfileUpdateRequest, email, avatarFile);
            return ResponseEntity.ok(new ApiResponse<UserProfileUpdateResponse>(true, "Profile updated successfully", userProfile));
        } catch (RuntimeException | JsonProcessingException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ApiResponse<UserProfileUpdateResponse>(false, e.getMessage(), null));
        }
    }
}
