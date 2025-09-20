package com.jlp_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class VerifyOTPService {
    private final RedisTemplate<String, Object> redisTemplate;

    public boolean verifyOtpEmail(String email) {
        String storedOtp = (String) redisTemplate.opsForValue().get("reset_token:" + email);
        return storedOtp != null && !storedOtp.isEmpty();
    }


}
