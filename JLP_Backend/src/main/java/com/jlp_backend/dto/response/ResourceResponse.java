package com.jlp_backend.dto.response;

import com.jlp_backend.enums.FileType;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ResourceResponse {
    String resourceId;
    String fileName;
    String fileUrl;
    FileType fileType;
    float fileSize;
    LocalDateTime uploadDate;
}
