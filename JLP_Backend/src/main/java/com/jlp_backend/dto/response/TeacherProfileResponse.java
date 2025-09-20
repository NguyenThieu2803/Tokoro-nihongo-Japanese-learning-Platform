package com.jlp_backend.dto.response;

import com.jlp_backend.entity.Level;
import com.jlp_backend.enums.Expertise;
import com.jlp_backend.enums.RequestTeacherStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Set;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TeacherProfileResponse {
    // From User entity
    String avatarUrl;
    String firstName;
    String lastName;
    String email;
    String phoneNumber;
    String address;
    String country;
    Boolean gender;
    Level level;

    // From Teacher entity
    List<String> idCardImages;
    List<String> certificateImages;
    String videoUrl;
    MultipartFile videoFile;
    String description;
    RequestTeacherStatus status;
    Set<Expertise> expertises;
}
