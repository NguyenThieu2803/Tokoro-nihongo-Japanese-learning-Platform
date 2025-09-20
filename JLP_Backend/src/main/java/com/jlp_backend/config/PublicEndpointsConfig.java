package com.jlp_backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Arrays;
import java.util.List;

@Configuration
public class PublicEndpointsConfig {

    @Bean
    public List<String> publicEndpoints() {
        return Arrays.asList(
                "/oauth2/**",
                "/auth/**",
                "/convert/katakana",
                "/news/**",
                "/dictionary/**",
                "/forum/**",
                "/teachers/**",
                "/feedbacks/teacher/**",
                "/feedbacks/average-rating/**"
        );
    }
}
