package com.jlp_backend.dto.request;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Setter
@AllArgsConstructor
@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ChangePassRequest {
    @NotBlank(message = "Mật khẩu không được để trống")
    String passOld;
    @NotBlank(message = "Mật khẩu không được để trống")
    String passNew;
}