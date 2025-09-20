package com.jlp_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Setter
@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class CreatePostRequest {
    @NotBlank(message = "Tiêu đề không được để trống")
    @Size(max = 150, message = "Tiêu đề không được quá 150 ký tự")
    String title;
    @NotBlank(message = "Nội dung không được để trống")
    String content;
    String image;
    @NotBlank(message = "Danh mục không được để trống")
    String category;
    String userId;
}
