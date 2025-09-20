package com.jlp_backend.service;

import com.jlp_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class EmailService {
    private final JavaMailSender mailSender;
    private final UserRepository userRepository;
    private final RedisTemplate<String, Object> redisTemplate;


    public void sendMail(String otp, String email) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("Your OTP Code");
        message.setText("Your OTP is: " + otp + ". It is valid for 5 minutes.");
        try {
            mailSender.send(message);
            redisTemplate.opsForValue().set("otp:" + email, otp, 5, TimeUnit.MINUTES);
        } catch (Exception e) {
            throw new IllegalArgumentException("Failed to send email: " + e.getMessage());
        }
    }

    //    veri otp
    public Boolean verifyOtp(String otp, String email) {
        String key = "otp:" + email;
        String storedOtp = (String) redisTemplate.opsForValue().get(key);

        if (storedOtp != null && storedOtp.equals(otp)) {
            redisTemplate.delete(key);
            redisTemplate.opsForValue().set("reset_token:" + email, "true", 10, TimeUnit.MINUTES);
            return true;
        }
        return false;
    }

    //    check mail có trong database không
    public Boolean checkEmail(String email) {
        return userRepository.findByEmail(email).isPresent();
    }
}