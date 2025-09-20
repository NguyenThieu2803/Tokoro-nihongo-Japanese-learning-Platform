package com.jlp_backend.filter;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.util.CookieUtil;
import com.jlp_backend.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.jetbrains.annotations.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class TokenFilter extends OncePerRequestFilter {
    private final List<String> publicEndpoints;
    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    @Override
    protected void doFilterInternal(HttpServletRequest request, @NotNull HttpServletResponse response, @NotNull FilterChain filterChain)
            throws ServletException, IOException {
        String fullPath = request.getRequestURI();
        String contextPath = request.getContextPath();
        
        // Remove context path to match against our configured patterns
        String path = fullPath;
        if (contextPath != null && !contextPath.isEmpty() && fullPath.startsWith(contextPath)) {
            path = fullPath.substring(contextPath.length());
        }


        // Check if the request is for a public endpoint
        if (isPublicEndpoint(path)) {
            filterChain.doFilter(request, response);
            return;
        }

        // For non-public endpoints, check for token
        Optional<String> token = CookieUtil.getCookieValue(request, "accessToken");
        if (token.isEmpty() || token.get().isEmpty()) {
            sendErrorResponse(response, "Token is missing");
            return;
        }

        try {
            String userId = JwtUtil.extractUserId(token.get());
            request.setAttribute("userId", userId);
            filterChain.doFilter(request, response);
        } catch (Exception e) {
            sendErrorResponse(response, "Invalid or expired token");
        }
    }

    private boolean isPublicEndpoint(String path) {
        for (String pattern : publicEndpoints) {
            if (pathMatcher.match(pattern, path)) {
                return true;
            }
        }
        return false;
    }

    private void sendErrorResponse(HttpServletResponse response, String message) throws IOException {
        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType("application/json");
        ApiResponse<Void> apiResponse = new ApiResponse<>(false, message, null);
        response.getWriter().write(new ObjectMapper().writeValueAsString(apiResponse));
    }
}
