package com.jlp_backend.service.interfaces;

import com.jlp_backend.dto.request.AuthRequest;
import com.jlp_backend.dto.request.RegisterRequest;
import com.jlp_backend.dto.response.AuthResponse;
import com.jlp_backend.dto.response.LoginResponse;
import com.jlp_backend.dto.response.RegisterResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public interface AuthService {
    RegisterResponse register(RegisterRequest request);
    LoginResponse login(AuthRequest request, HttpServletResponse response);
    AuthResponse refreshToken(HttpServletRequest request, HttpServletResponse response);
    LoginResponse me(HttpServletRequest request);
}
