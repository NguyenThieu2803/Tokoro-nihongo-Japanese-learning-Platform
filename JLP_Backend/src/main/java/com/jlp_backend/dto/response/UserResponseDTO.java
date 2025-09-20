package com.jlp_backend.dto.response;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class UserResponseDTO {
    String userId;
    String firstName;
    String lastName;
    String email;
    String phoneNumber;
    String address;
    String country;
}