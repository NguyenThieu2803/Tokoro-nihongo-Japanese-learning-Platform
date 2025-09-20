package com.jlp_backend.service;

import com.jlp_backend.entity.User;
import com.jlp_backend.exception.IncorrectOldPasswordException;
import com.jlp_backend.exception.UserNotFoundException;
import com.jlp_backend.repository.UserRepository;
import com.jlp_backend.service.interfaces.PasswordService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PasswordServiceImpl implements PasswordService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Change Password
    @Override
    public void changePassword(String passOld, String passNew, String UserId) {
        User user = userRepository.findByUserId(UserId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        if (!passwordEncoder.matches(passOld, user.getPassword())) {
            throw new IncorrectOldPasswordException("Old password is incorrect");
        }

        if (passwordEncoder.matches(passNew, user.getPassword())) {
            throw new IllegalArgumentException("New password must be different from the old password");
        }

        user.setPassword(passwordEncoder.encode(passNew));
        userRepository.save(user);
    }

    // Reset Password
    @Override
    public void resetPassword(String passNew, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        if (passwordEncoder.matches(passNew, user.getPassword())) {
            throw new IllegalArgumentException("New password must be different from the old password");
        }

        user.setPassword(passwordEncoder.encode(passNew));
        userRepository.save(user);
    }
}
