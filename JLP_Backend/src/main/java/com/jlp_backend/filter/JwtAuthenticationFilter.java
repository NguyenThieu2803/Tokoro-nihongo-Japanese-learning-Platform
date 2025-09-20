package com.jlp_backend.filter;

import com.jlp_backend.service.interfaces.CustomUserDetailsService;
import com.jlp_backend.util.CookieUtil;
import com.jlp_backend.util.JwtUtil;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.jetbrains.annotations.NotNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final Logger logger = LoggerFactory.getLogger(JwtAuthenticationFilter.class);
    private final CustomUserDetailsService userDetailsService;
    private final RedisTemplate<String, Object> redisTemplate;
    @Override
    protected void doFilterInternal(
            @NotNull HttpServletRequest request,
            @NotNull HttpServletResponse response,
            @NotNull FilterChain chain
    ) throws ServletException, IOException {
        logger.info("JwtAuthenticationFilter triggered for URI: {}", request.getRequestURI());
        Optional<String> jwtOpt = CookieUtil.getCookieValue(request, "accessToken");

        if (jwtOpt.isEmpty()) {
            logger.debug("No JWT token found in request");
            chain.doFilter(request, response);
            return;
        }

        String jwt = jwtOpt.get();

        // Check if the token is blacklisted
        if (Boolean.TRUE.equals(redisTemplate.hasKey(jwt))) {
            logger.warn("JWT token is blacklisted: {}", jwt);
            throw new JwtException("Invalid JWT (blacklisted)");
        }

        // Extract email and roles from JWT
        String email = JwtUtil.extractEmail(jwt);
        List<String> roles = JwtUtil.extractRoles(jwt);

        // Validate extracted data
        if (email == null || email.isBlank()) {
            logger.warn("No email found in JWT: {}", jwt);
            chain.doFilter(request, response);
            return;
        }

        if (roles == null || roles.isEmpty()) {
            logger.warn("No roles found in JWT for email: {}", email);
            chain.doFilter(request, response);
            return;
        }

        // Load UserDetails
        UserDetails userDetails;
        try {
            userDetails = userDetailsService.loadUserByEmail(email);
            if (userDetails == null) {
                logger.warn("User not found for email: {}", email);
                chain.doFilter(request, response);
                return;
            }
            if(!userDetailsService.isUserLocked(email)) {
                logger.warn("User account is locked: {}", email);
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("Accout locked by admin.");
                return;
            }

        } catch (Exception e) {
            logger.error("Error loading user details for email: {}", email, e);
            chain.doFilter(request, response);
            return;
        }

        // Convert roles to GrantedAuthority
        List<GrantedAuthority> authorities = roles.stream()
                .filter(role -> role != null && !role.isBlank())
                .map(role -> {
                    if (!role.startsWith("ROLE_")) {
                        return new SimpleGrantedAuthority("ROLE_" + role);
                    }
                    return new SimpleGrantedAuthority(role);
                })
                .collect(Collectors.toList());

        if (authorities.isEmpty()) {
            logger.warn("No valid authorities found for user: {}", email);
            chain.doFilter(request, response);
            return;
        }

        // Create and set authentication
        try {
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    userDetails, null, authorities
            );
            auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(auth);
            logger.info("Authentication set for user: {}", email);
        } catch (Exception e) {
            logger.error("Error setting authentication for user: {}", email, e);
            chain.doFilter(request, response);
            return;
        }

        chain.doFilter(request, response);
    }
}