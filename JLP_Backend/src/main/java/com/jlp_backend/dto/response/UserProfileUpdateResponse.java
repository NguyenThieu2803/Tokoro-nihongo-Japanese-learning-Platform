package com.jlp_backend.dto.response;

import com.jlp_backend.entity.Level;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;



@Data
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class UserProfileUpdateResponse {
     String firstName;
     String lastName;
     String email;
     String phoneNumber;
     String address;
     String country;
     boolean gender;
     @ManyToOne
     @JoinColumn(name = "level_id", nullable = true)
     Level level;
     String avatar;
}
