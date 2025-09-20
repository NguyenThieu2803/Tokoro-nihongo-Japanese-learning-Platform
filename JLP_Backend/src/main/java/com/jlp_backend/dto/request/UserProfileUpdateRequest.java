package com.jlp_backend.dto.request;


import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.FieldDefaults;
import org.springframework.web.multipart.MultipartFile;

@Setter
@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class UserProfileUpdateRequest {

    @NotBlank(message = "Fist name not empty")
    String firstName;

    @NotBlank(message = "Last name not empty")
    String lastName;

    @Email(message = "Email not valid")
    String email;

    String phoneNumber;
    String address;
    String country;
    boolean gender;
    @JsonIgnoreProperties(ignoreUnknown = true)
    MultipartFile avatarFile;

    @NotNull(message = "level not null")
    String levelName;
}
