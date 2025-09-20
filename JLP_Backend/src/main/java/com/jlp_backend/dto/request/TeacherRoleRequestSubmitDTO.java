package com.jlp_backend.dto.request;

import lombok.Builder;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Data
@Builder
public class TeacherRoleRequestSubmitDTO {
    private List<MultipartFile> cccd;
    private List<MultipartFile> certificate;
}
