package com.jlp_backend.controller;

import com.jlp_backend.config.AppProperties;
import com.jlp_backend.dto.request.*;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.AuthResponse;
import com.jlp_backend.dto.response.LoginResponse;
import com.jlp_backend.dto.response.RegisterResponse;
import com.jlp_backend.entity.User;
import com.jlp_backend.service.EmailService;
import com.jlp_backend.service.VerifyOTPService;
import com.jlp_backend.service.interfaces.AuthService;
import com.jlp_backend.service.interfaces.PasswordService;
import com.jlp_backend.util.CookieUtil;
import com.jlp_backend.util.JwtUtil;
import com.jlp_backend.util.OtpUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hibernate.type.descriptor.java.ObjectJavaType;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
@RestController
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;
    private final PasswordService passwordService;
    private final RedisTemplate<String, Object> redisTemplate;
    private final EmailService emailService;
    private final VerifyOTPService verifyOTP;

    private static final String ACCESS_TOKEN = "accessToken";
    private static final String REFRESH_TOKEN = "refreshToken";
    private final AppProperties appProperties;

    @PostMapping("/auth/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody AuthRequest authRequest, HttpServletResponse response) {
        LoginResponse loginResponse = authService.login(authRequest, response);
        return ResponseEntity.ok(new ApiResponse<>(true, "Login successful!", loginResponse));
    }

    @PostMapping("/auth/register")
    public ResponseEntity<ApiResponse<RegisterResponse>> register(@Valid @RequestBody RegisterRequest registerRequest) {
        RegisterResponse registerResponse = authService.register(registerRequest);
        return ResponseEntity.ok(new ApiResponse<>(true, "Register successful!", registerResponse));
    }

    @PostMapping("/auth/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(HttpServletRequest request, HttpServletResponse response) {
        AuthResponse authResponse = authService.refreshToken(request, response);
        return ResponseEntity.ok(new ApiResponse<>(true, "Token refreshed successfully!", authResponse));
    }

    @PostMapping("/auth/logout")
    public ResponseEntity<ApiResponse<Void>> logout(HttpServletRequest request, HttpServletResponse response) {
        Optional<String> tokenOpt = CookieUtil.getCookieValue(request, ACCESS_TOKEN);
        tokenOpt.ifPresent(token -> {
            long expiration = JwtUtil.getExpirationTime(token);
            redisTemplate.opsForValue().set(
                    "blacklist:" + token,
                    "true",
                    expiration - System.currentTimeMillis(),
                    TimeUnit.MILLISECONDS
            );
            // Xóa cookie với domain khớp với cookie gốc
            String domain = appProperties.getCookieDomain();
            response.addHeader(HttpHeaders.SET_COOKIE,
                    CookieUtil.createExpiredCookie(response, ACCESS_TOKEN, domain));
            response.addHeader(HttpHeaders.SET_COOKIE,
                    CookieUtil.createExpiredCookie(response, REFRESH_TOKEN, domain));
        });
        return ResponseEntity.ok(new ApiResponse<>(true, "Logout successful!", null));
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(HttpServletRequest httpServletRequest, @Valid @RequestBody ChangePassRequest authRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        System.out.println("juu"+userId);
        passwordService.changePassword(authRequest.getPassOld(), authRequest.getPassNew(),userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Password changed successfully!", null));
    }


    @PostMapping("/auth/otp")
    public ResponseEntity<ApiResponse<Void>> otp(@Valid @RequestBody OtpRequest otpRequest) {
        if(Boolean.TRUE.equals(emailService.checkEmail(otpRequest.getEmail())))
        {
            String otp = OtpUtil.generateOTP();
            emailService.sendMail(otp, otpRequest.getEmail());
            return ResponseEntity.ok(new ApiResponse<>(true, "OTP sent!", null));
        }
        return ResponseEntity.badRequest().body(new ApiResponse<>(false, "Email not found!", null));

    }

    @PostMapping("/auth/otp-confirm")
    public ResponseEntity<ApiResponse<Void>> confirmOtp(@Valid @RequestBody OtpComfirmRequest otpComfirmRequest) {
        boolean isValid = emailService.verifyOtp(otpComfirmRequest.getOtp(), otpComfirmRequest.getEmail());
        if (isValid) {
            return ResponseEntity.ok(new ApiResponse<>(true, "OTP confirmed!", null));
        }
        return ResponseEntity.badRequest().body(new ApiResponse<>(false, "Invalid OTP!", null));
    }

    @PostMapping("/auth/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody ResetPassRequest resetPassRequest) {
        boolean isOtpValid = verifyOTP.verifyOtpEmail(resetPassRequest.getEmail());
        if (isOtpValid && Objects.equals(resetPassRequest.getPassNew(), resetPassRequest.getPassNewComfirm())) {
            passwordService.resetPassword(resetPassRequest.getPassNew(), resetPassRequest.getEmail());
            return ResponseEntity.ok(new ApiResponse<>(true, "Password reset successful!", null));
        }
        return ResponseEntity.badRequest().body(new ApiResponse<>(false, "Password reset failed!", null));
    }

    @GetMapping("/auth/me")
    public ResponseEntity<ApiResponse<LoginResponse>> me(HttpServletRequest request) {
        LoginResponse loginResponse = authService.me(request);
        return ResponseEntity.ok(new ApiResponse<>(true, "User found!", loginResponse));
    }
}

