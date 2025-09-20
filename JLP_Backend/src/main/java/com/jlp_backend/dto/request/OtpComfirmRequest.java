package com.jlp_backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.validation.annotation.Validated;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Validated
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class OtpComfirmRequest {
    @NotBlank(message = "Otp không được để trống")
    String otp;
    @Email(message = "Email không đúng định dạng")
    String email;

}
