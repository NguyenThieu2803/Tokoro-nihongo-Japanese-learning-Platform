package com.jlp_backend.dto.request;

import com.jlp_backend.enums.Expertise;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.springframework.web.multipart.MultipartFile;

import java.util.Set;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TeacherProfileUpdateRequest {
    String avatarUrl;
    MultipartFile avatarFile;
    String firstName;
    String lastName;
    String phoneNumber;
    String address;
    String country;
    Boolean gender;
    String videoUrl;
    MultipartFile videoFile;
    String description;
}