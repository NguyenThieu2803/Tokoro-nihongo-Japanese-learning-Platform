package com.jlp_backend.controller;

import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.ResourceResponse;
import com.jlp_backend.service.ResourceService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/resources")
@RequiredArgsConstructor
public class ResourseController {
    private final ResourceService resourceService;
    final int MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
    // Upload files to a room
    @PostMapping("/{roomId}")
    public ResponseEntity<ApiResponse<List<ResourceResponse>>> uploadFiles(
            @PathVariable String roomId, HttpServletRequest httpServletRequest,
            @RequestParam("files") List<MultipartFile> files) {
        httpServletRequest.getAttribute("userId");
        List<String> errorMessages = new ArrayList<>();

        // Kiểm tra kích thước file ngay tại Controller
        for (MultipartFile file : files) {
            if (file.isEmpty()) continue;
            if (file.getSize() > MAX_FILE_SIZE) {
                errorMessages.add("File " + file.getOriginalFilename() + " exceeds the maximum allowed size (100MB).");
            }
        }

        // Nếu có file vượt quá giới hạn, trả về lỗi ngay lập tức
        if (!errorMessages.isEmpty()) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, String.join("; ", errorMessages), null));
        }

        // Nếu tất cả file hợp lệ, tiếp tục upload
        List<ResourceResponse> resources = resourceService.uploadFiles(roomId, files);
        return ResponseEntity.ok(new ApiResponse<>(true, "Files uploaded successfully", resources));
    }


    // Get all resources by roomId
    @GetMapping("/{roomId}")
    public ResponseEntity<ApiResponse<List<ResourceResponse>>> getResourcesByRoomId(@PathVariable String roomId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        List<ResourceResponse> resources = resourceService.getResourcesByRoomId(roomId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get resources successfully", resources));
    }

    // Delete resource by resourceId
    @DeleteMapping("/{resourceId}")
    public ResponseEntity<ApiResponse<Void>> deleteResource(@PathVariable String resourceId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        resourceService.deleteResource(resourceId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Resource deleted successfully", null));
    }
}
