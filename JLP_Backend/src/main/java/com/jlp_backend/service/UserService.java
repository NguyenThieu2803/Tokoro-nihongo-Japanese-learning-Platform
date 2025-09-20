package com.jlp_backend.service;

import com.jlp_backend.dto.request.UserProfileUpdateRequest;
import com.jlp_backend.dto.response.UserProfileUpdateResponse;
import com.jlp_backend.entity.Level;
import com.jlp_backend.entity.User;
import com.jlp_backend.enums.FileType;
import com.jlp_backend.mapper.UserMapper;
import com.jlp_backend.repository.LevelRepository;
import com.jlp_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.Optional;
@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final LevelRepository levelRepository;
    private final UserMapper userMapper;
    private final CloudinaryService cloudinaryService;


    //Get User profile
    public UserProfileUpdateResponse getUserProfile(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return userMapper.toUserProfileUpdateResponse(user);
    }

    // Update profile
    public UserProfileUpdateResponse updateUserProfile(UserProfileUpdateRequest userProfileUpdateRequest, String email, MultipartFile avatarFile) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));

        user.setUserId(user.getUserId());
        Optional.ofNullable(userProfileUpdateRequest.getFirstName()).ifPresent(user::setFirstName);
        Optional.ofNullable(userProfileUpdateRequest.getLastName()).ifPresent(user::setLastName);
        Optional.ofNullable(userProfileUpdateRequest.getPhoneNumber()).ifPresent(user::setPhoneNumber);
        Optional.ofNullable(userProfileUpdateRequest.getAddress()).ifPresent(user::setAddress);
        Optional.ofNullable(userProfileUpdateRequest.getCountry()).ifPresent(user::setCountry);
        user.setGender(userProfileUpdateRequest.isGender());
        if (userProfileUpdateRequest.getLevelName() != null ) {
            Level level = levelRepository.getLevelByLevelName(userProfileUpdateRequest.getLevelName())
                    .orElseThrow(() -> new RuntimeException("Level not found: " + userProfileUpdateRequest.getLevelName()));
            user.setLevel(level);
        }


        if (avatarFile != null && !avatarFile.isEmpty()) {
            try {
                Map avatarResult = cloudinaryService.uploadFile(avatarFile,user.getPublic_id(), FileType.IMAGE);
                user.setAvatar(avatarResult.get("url").toString());
                user.setPublic_id(avatarResult.get("public_id").toString());
            } catch (IOException e) {
                throw new IllegalStateException("Failed to upload image", e);
            }
        }

        userRepository.save(user);
        return userMapper.toUserProfileUpdateResponse(user);
    }


}
