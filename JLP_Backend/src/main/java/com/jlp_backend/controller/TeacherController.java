package com.jlp_backend.controller;

import com.jlp_backend.dto.TeacherRoleReviewDTO;
import com.jlp_backend.dto.request.ExpertiseUpdateRequest;
import com.jlp_backend.dto.request.TeacherDocumentsUpdateRequest;
import com.jlp_backend.dto.request.TeacherProfileUpdateRequest;
import com.jlp_backend.dto.request.TeacherRoleRequestResponseDTO;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.TeacherDetailResponse;
import com.jlp_backend.dto.response.TeacherProfileResponse;
import com.jlp_backend.dto.response.TeacherResponse;
import com.jlp_backend.service.TeacherService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class TeacherController {

    private final TeacherService teacherService;

    @GetMapping("/teachers")
    public ResponseEntity<ApiResponse<List<TeacherResponse>>> getAllTeachers() {
        List<TeacherResponse> teachers = teacherService.getAllTeachers();
        return ResponseEntity.ok(new ApiResponse<>(true, "Get teacher successfully", teachers));
    }

    // Get teacher by ID
    @GetMapping("/teachers/{id}")
    public ResponseEntity<ApiResponse<TeacherDetailResponse>> getTeacherById(@PathVariable String id) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Get teacher successfully", teacherService.getTeacherById(id)));
    }

    @PutMapping("/teacher/expertises")
    public ResponseEntity<String> updateTeacherExpertise(
            HttpServletRequest httpServletRequest,
            @RequestBody ExpertiseUpdateRequest expertiseUpdateRequest) {
        // Logic giữ nguyên

        String userId = (String) httpServletRequest.getAttribute("userId");
        try {
            // Call the service to update expertise
            teacherService.updateTeacherExpertise(userId, expertiseUpdateRequest);
            return ResponseEntity.ok("Expertise updated successfully.");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error updating expertise: " + e.getMessage());
        }
    }

    @GetMapping("/teachers/expertises")
    public ResponseEntity<ApiResponse<Map<String, String>>> getAllExpertise() {
        Map<String, String> expertiseList = teacherService.getAllExpertise();
        return ResponseEntity.ok(new ApiResponse<>(true, "Get all expertise successfully", expertiseList));
    }

    @GetMapping("/teacher/expertises")
    public ResponseEntity<ApiResponse<List<Map<String, String>>>> getAllExpertiseByTeacher(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        List<Map<String, String>> expertiseList = teacherService.getExpertiseByTeacher(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get all expertise successfully", expertiseList));
    }


    // all apis related to role change request
    @PostMapping(value = "/role-change-request/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('LEARNER')")
    public ResponseEntity<ApiResponse<TeacherRoleRequestResponseDTO>> submitRoleChangeRequest(
            @RequestPart(value = "cccd", required = false) List<MultipartFile> cccdFiles,
            @RequestPart(value = "certificate", required = false) List<MultipartFile> certificateFiles,
            HttpServletRequest httpServletRequest) {

        String userId = (String) httpServletRequest.getAttribute("userId");
        System.out.println("User ID beeeeeee: " + userId);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>(false, "User not authenticated", null));
        }
        try {
            TeacherRoleRequestResponseDTO responseDTO = teacherService.submitRoleChangeRequest(userId, cccdFiles, certificateFiles);
            return ResponseEntity.ok(new ApiResponse<>(true, "Role change request submitted successfully", responseDTO));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(false, "An unexpected error occurred", null));
        }
    }

    @GetMapping("/secure-files/{folder}/{filename:.+}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('TEACHER')")
    public ResponseEntity<?> getSecureFile(
            @PathVariable String folder,
            @PathVariable String filename) {
        try {
            // Bảo vệ path injection
            if (folder.contains("..") || filename.contains("..") || folder.contains("/") || filename.contains("/")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid path");
            }

            Path uploadDir = Paths.get(System.getProperty("user.dir"), "uploads", folder).normalize();
            Path filePath = uploadDir.resolve(filename).normalize();
            if (!Files.exists(filePath)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("File not found");
            }

            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("File not accessible");
            }

            String contentType = Files.probeContentType(filePath);
            if (contentType == null) {
                contentType = "application/octet-stream";
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                    .body(resource);

        } catch (MalformedURLException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Malformed file URL");
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("IO Exception: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Unknown error: " + e.getMessage());
        }
    }


    @GetMapping("/role-change-request/list")
    public ResponseEntity<ApiResponse<List<TeacherRoleRequestResponseDTO>>> getRoleChangeRequests(
            @RequestParam(defaultValue = "0") int page, HttpServletRequest httpServletRequest,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status) {
        httpServletRequest.getAttribute("userId");
        List<TeacherRoleRequestResponseDTO> requests = teacherService.getRoleChangeRequests(page, size, status);
        return ResponseEntity.ok(new ApiResponse<>(true, "Requests retrieved successfully", requests));
    }

    @GetMapping("/role-change-request/{teacherId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TeacherRoleRequestResponseDTO>> getRoleChangeRequestById(@PathVariable String teacherId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        try {
            TeacherRoleRequestResponseDTO request = teacherService.getRoleChangeRequestById(teacherId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Request retrieved successfully", request));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @PutMapping("/role-change-request/review/{teacherId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> reviewRequest(
            @PathVariable String teacherId, HttpServletRequest httpServletRequest,
            @RequestBody TeacherRoleReviewDTO reviewDTO) {
        httpServletRequest.getAttribute("userId");
        try {
            teacherService.reviewRoleChangeRequest(teacherId, reviewDTO);
            return ResponseEntity.ok(new ApiResponse<>(true, "Request reviewed successfully", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @DeleteMapping("/role-change-request/delete/{teacherId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteRoleChangeRequest(@PathVariable String teacherId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        try {
            teacherService.deleteRoleChangeRequest(teacherId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Request deleted successfully", null));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @GetMapping("/profile/teacher")
    public ResponseEntity<ApiResponse<TeacherProfileResponse>> getTeacherProfile(HttpServletRequest request) {
        try {
            String userId = (String) request.getAttribute("userId");
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "User not authenticated", null));
            }

            TeacherProfileResponse profile = teacherService.getTeacherProfile(userId);
            return ResponseEntity.ok(new ApiResponse<>(true, "Teacher profile retrieved successfully", profile));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(false, "An unexpected error occurred: " + e.getMessage(), null));
        }
    }

    @PutMapping(value = "/profile/teacher", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<TeacherProfileResponse>> updateTeacherProfile(
            HttpServletRequest request,
            @RequestPart(value = "avatarFile", required = false) MultipartFile avatarFile,
            @RequestPart(value = "firstName", required = false) String firstName,
            @RequestPart(value = "lastName", required = false) String lastName,
            @RequestPart(value = "phoneNumber", required = false) String phoneNumber,
            @RequestPart(value = "address", required = false) String address,
            @RequestPart(value = "country", required = false) String country,
            @RequestPart(value = "gender", required = false) String gender,
            @RequestPart(value = "videoFile", required = false) MultipartFile videoFile,
            @RequestPart(value = "description", required = false) String description) {
        try {
            String userId = (String) request.getAttribute("userId");
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "User not authenticated", null));
            }

            TeacherProfileUpdateRequest updateDTO = TeacherProfileUpdateRequest.builder()
                    .avatarFile(avatarFile)
                    .firstName(firstName)
                    .lastName(lastName)
                    .phoneNumber(phoneNumber)
                    .address(address)
                    .country(country)
                    .gender(gender != null ? Boolean.valueOf(gender) : null)
                    .videoFile(videoFile)
                    .description(description)
                    .build();

            TeacherProfileResponse updatedProfile = teacherService.updateTeacherProfile(userId, updateDTO);
            return ResponseEntity.ok(new ApiResponse<>(true, "Teacher profile updated successfully", updatedProfile));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse<>(false, e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(false, "An unexpected error occurred: " + e.getMessage(), null));
        }
    }

    @PutMapping(value = "/profile/teacher/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<TeacherProfileResponse>> updateTeacherDocuments(
            HttpServletRequest request,
            @RequestPart(value = "idCardImages", required = false) List<MultipartFile> idCardImages,
            @RequestPart(value = "certificateImages", required = false) List<MultipartFile> certificateImages) {
        try {
            String userId = (String) request.getAttribute("userId");
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>(false, "Người dùng chưa được xác thực", null));
            }

            // Thêm log chi tiết hơn
            System.out.println("Received request to update teacher documents for userId: " + userId);
            System.out.println("idCardImages: " + (idCardImages != null ? idCardImages.size() : "null"));
            if (idCardImages != null) {
                for (MultipartFile file : idCardImages) {
                    System.out.println("idCardImage: " + file.getOriginalFilename() + ", size: " + file.getSize());
                }
            }
            System.out.println("certificateImages: " + (certificateImages != null ? certificateImages.size() : "null"));
            if (certificateImages != null) {
                for (MultipartFile file : certificateImages) {
                    System.out.println("certificateImage: " + file.getOriginalFilename() + ", size: " + file.getSize());
                }
            }

            TeacherDocumentsUpdateRequest updateRequest = TeacherDocumentsUpdateRequest.builder()
                    .idCardImages(idCardImages)
                    .certificateImages(certificateImages)
                    .build();
            System.out.println("Update request: " + updateRequest);
            TeacherProfileResponse updatedProfile = teacherService.updateTeacherDocuments(userId, updateRequest);
            return ResponseEntity.ok(new ApiResponse<>(true, "Cập nhật tài liệu thành công", updatedProfile));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(false, "Đã xảy ra lỗi không mong muốn: " + e.getMessage(), null));
        }
    }
}