package com.jlp_backend.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TeacherDocumentsUpdateRequest {
    List<MultipartFile> idCardImages;
    List<MultipartFile> certificateImages;
    List<String> idCardImagesToDelete; // Trường mới để lưu danh sách URL cần xóa
    List<String> certificateImagesToDelete; // Trường mới để lưu danh sách URL cần xóa
}