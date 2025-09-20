package com.jlp_backend.dto.response;

import com.jlp_backend.entity.User;
import lombok.AccessLevel;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ManageLearnerResponse {
    String userId;
    String firstName;
    String lastName;
    Boolean gender;
    String phoneNumber;
    String address;
    String country;
    String email;
    String avatar;
    Boolean status;

    public static List<ManageLearnerResponse> fromListUser(List<User> users) {
        return users.stream().map(user -> {
            ManageLearnerResponse manageLearnerResponse = new ManageLearnerResponse();
            manageLearnerResponse.setUserId(user.getUserId());
            manageLearnerResponse.setFirstName(user.getFirstName());
            manageLearnerResponse.setLastName(user.getLastName());
            manageLearnerResponse.setGender(user.getGender());
            manageLearnerResponse.setPhoneNumber(user.getPhoneNumber());
            manageLearnerResponse.setAddress(user.getAddress());
            manageLearnerResponse.setCountry(user.getCountry());
            manageLearnerResponse.setEmail(user.getEmail());
            manageLearnerResponse.setAvatar(user.getAvatar());
            manageLearnerResponse.setStatus(user.getStatus());
            return manageLearnerResponse;
        }).toList();
    }
}
