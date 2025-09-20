package com.jlp_backend.dto.request;

import com.jlp_backend.dto.response.UserResponseDTO;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.Date;
import java.util.List;

@Data
@Builder
public class TeacherRoleRequestResponseDTO {
     String teacherId;
     List<String> cccd;
     List<String> certificate;
     String status;
     Date submittedAt;
     Date reviewedAt;
     String message;
     UserResponseDTO user;
}