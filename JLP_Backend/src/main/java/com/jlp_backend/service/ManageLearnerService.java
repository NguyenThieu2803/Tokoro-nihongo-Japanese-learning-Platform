package com.jlp_backend.service;

import com.jlp_backend.entity.User;
import com.jlp_backend.enums.FileType;
import com.jlp_backend.enums.Role;
import com.jlp_backend.repository.LearnerRepository;
import com.jlp_backend.repository.ManageLearnerRepository;
import com.jlp_backend.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@Service
@AllArgsConstructor
public class ManageLearnerService {
    private final ManageLearnerRepository manageLearnerRepository;
    private final LearnerRepository learnerRepository;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;

    // Get All by Role Learner
    public List<User> getAllLearner(String userId) {
        if (userId == null) {
            throw new IllegalArgumentException("User ID cannot be null");
        }
        User currentUser = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        if (currentUser.getRoles().stream()
                .noneMatch(role -> role.getName().equals(Role.ADMIN.name()))) {
            throw new SecurityException("Only users with ADMIN role can access this resource");
        }
        return manageLearnerRepository.findAllByRole(Role.LEARNER.name());
    }

    @Transactional
    public void lockLearner(String userId) {
        User currentUser = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        boolean status = currentUser.getStatus();
        if (status) {
            learnerRepository.lockLearner(userId)
                    .orElseThrow(() -> new IllegalArgumentException("Failed to lock account"));
        } else {
            learnerRepository.unlockLearner(userId)
                    .orElseThrow(() -> new IllegalArgumentException("Failed to unlock account"));
        }
    }

    // Update learner by ID
    @Transactional
    public User updateLearner(String userId, User updatedUser, MultipartFile avMultipartFile) {
        User existingUser = manageLearnerRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));

        boolean isLearner = existingUser.getRoles().stream()
                .anyMatch(role -> role.getName().equals(Role.LEARNER.name()));
        if (!isLearner) {
            throw new IllegalArgumentException("User with id " + userId + " is not a learner");
        }
        // Update only non-null fields
        if (updatedUser.getFirstName() != null) {
            existingUser.setFirstName(updatedUser.getFirstName());
        }
        if (updatedUser.getLastName() != null) {
            existingUser.setLastName(updatedUser.getLastName());
        }
        if (updatedUser.getGender() != null) {
            existingUser.setGender(updatedUser.getGender());
        }
        if (updatedUser.getPhoneNumber() != null) {
            existingUser.setPhoneNumber(updatedUser.getPhoneNumber());
        }
        if (updatedUser.getAddress() != null) {
            existingUser.setAddress(updatedUser.getAddress());
        }
        if (updatedUser.getCountry() != null) {
            existingUser.setCountry(updatedUser.getCountry());
        }
        if (updatedUser.getEmail() != null) {
            existingUser.setEmail(updatedUser.getEmail());
        }
        if (avMultipartFile != null && !avMultipartFile.isEmpty()) {
            try {
                // Extract old public_id from existing avatar URL (if any)
                String oldFileId = null;
                if (existingUser.getAvatar() != null && !existingUser.getAvatar().isEmpty()) {
                    oldFileId = (existingUser.getAvatar());
                }
                // Upload new avatar
                Map<String, Object> uploadResult = cloudinaryService.uploadFile(
                        avMultipartFile,
                        oldFileId,
                        FileType.IMAGE
                );
                String avatarUrl = (String) uploadResult.get("secure_url");
                existingUser.setAvatar(avatarUrl);
            } catch (Exception e) {
                throw new IllegalArgumentException("Failed to upload avatar: " + e.getMessage());
            }
        }
        return manageLearnerRepository.save(existingUser);
    }
}