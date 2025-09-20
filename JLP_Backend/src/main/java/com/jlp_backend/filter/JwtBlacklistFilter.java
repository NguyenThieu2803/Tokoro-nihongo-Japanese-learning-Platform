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
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtBlacklistFilter extends OncePerRequestFilter {
    private static final Logger logger = LoggerFactory.getLogger(JwtBlacklistFilter.class);
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;


    @Override
    protected void doFilterInternal(@NotNull HttpServletRequest request, @NotNull HttpServletResponse response, @NotNull FilterChain filterChain)
            throws ServletException, IOException {
        logger.info("JwtBlacklistFilter triggered for URI: {}", request.getRequestURI());
        // Chỉ gọi extractToken một lần
        String token = JwtUtil.extractToken(request);

        if (token == null) {
            token = CookieUtil.getCookieValue(request, "accessToken").orElse(null);
        }

        if (token != null && redisTemplate.opsForValue().get("blacklist:" + token) != null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write(objectMapper.writeValueAsString(
                    new ApiResponse<>(false, "Token is blacklisted", null)));
            return;
        }
        filterChain.doFilter(request, response);
    }
}

