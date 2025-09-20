package com.jlp_backend.service;

import com.jlp_backend.dto.response.ResourceResponse;
import com.jlp_backend.entity.Resource;
import com.jlp_backend.entity.Room;
import com.jlp_backend.enums.FileType;
import com.jlp_backend.event.ResourceUploadedEvent;
import com.jlp_backend.repository.ResourceRepository;
import com.jlp_backend.repository.RoomRepository;
import com.jlp_backend.util.FileUploadUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
@Service
@RequiredArgsConstructor
public class ResourceService {

    private final ResourceRepository resourceRepository;
    private final RoomRepository roomRepository;
    private final CloudinaryService cloudinaryService;
    private final ApplicationEventPublisher eventPublisher;
    public List<ResourceResponse> uploadFiles(String roomId, List<MultipartFile> files) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        List<Resource> resources = new ArrayList<>();

        for (MultipartFile file : files) {
            if (file.isEmpty()) continue;

            FileType fileType = detectFileType(file);
            String fileName = file.getOriginalFilename();

            try {
                // ✅ Upload lên Cloudinary
                Map<String, Object> uploadResult = cloudinaryService.uploadFile(file, null, fileType);
                String fileUrl = (String) uploadResult.get("secure_url");
                String publicId = (String) uploadResult.get("public_id");

                // ✅ Tạo Resource trong database
                Resource resource = new Resource();
                resource.setRoom(room);
                resource.setFileName(fileName);
                resource.setFileUrl(fileUrl);
                resource.setType(fileType);
                resource.setFileSize(file.getSize());
                resource.setUploadDate(LocalDateTime.now());

                resources.add(resourceRepository.save(resource));

            } catch (Exception e) {
                throw new IllegalArgumentException("Failed to upload file: " + fileName, e);
            }
        }
        List<ResourceResponse> resourceResponses = new ArrayList<>();
        for (Resource resource : resources) {
            ResourceResponse resourceResponse = new ResourceResponse();
            resourceResponse.setResourceId(resource.getResourceId());
            resourceResponse.setFileName(resource.getFileName());
            resourceResponse.setFileUrl(resource.getFileUrl());
            resourceResponse.setFileType(resource.getType());
            resourceResponse.setUploadDate(resource.getUploadDate());

            resourceResponses.add(resourceResponse);
        }
        for (Resource resource : resources) {
            eventPublisher.publishEvent(new ResourceUploadedEvent(this,
                    room.getCourse().getTeacher().getUser(),
                    room,
                    resource.getFileName()));
        }
        return resourceResponses;
    }

    private FileType detectFileType(MultipartFile file) {
        String contentType = file.getContentType();
        if (contentType == null) {
            throw new IllegalArgumentException("Invalid file type");
        }

        if (contentType.startsWith("image/")) {
            return FileType.IMAGE;
        } else if (contentType.startsWith("audio/")) {
            return FileType.AUDIO;
        } else if (contentType.startsWith("video/")) {
            return FileType.VIDEO;
        } else if (contentType.equals("application/pdf")) {
            return FileType.PDF;
        } else if (contentType.equals("application/vnd.openxmlformats-officedocument.wordprocessingml.document") ||
                contentType.equals("application/msword")) {
            return FileType.DOC;
        } else if (contentType.equals("application/vnd.openxmlformats-officedocument.presentationml.presentation") ||
                contentType.equals("application/vnd.ms-powerpoint")) {
            return FileType.PPT;
        } else if (contentType.equals("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") ||
                contentType.equals("application/vnd.ms-excel")) {
            return FileType.EXCEL;
        }
        return FileType.UNKNOWN;
    }


    public void deleteResource(String resourceId) {
        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("Resource not found"));

        try {
            // Delete file from Cloudinary
            String publicId = FileUploadUtil.extractPublicId(resource.getFileUrl());
            cloudinaryService.deleteFile(publicId, resource.getType());
            // Delete resource from database
            resourceRepository.deleteById(resourceId);
        } catch (Exception e) {
            throw new IllegalArgumentException("Failed to delete resource: " + resourceId, e);
        }
    }

    public List<ResourceResponse> getResourcesByRoomId(String roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        List<Resource> resources = resourceRepository.findByRoom(room);
        List<ResourceResponse> resourceResponses = new ArrayList<>();
        for (Resource resource : resources) {
            ResourceResponse resourceResponse = new ResourceResponse();
            resourceResponse.setResourceId(resource.getResourceId());
            resourceResponse.setFileName(resource.getFileName());
            resourceResponse.setFileUrl(resource.getFileUrl());
            resourceResponse.setFileType(resource.getType());
            resourceResponse.setUploadDate(resource.getUploadDate());
            resourceResponse.setFileSize(resource.getFileSize());
            resourceResponses.add(resourceResponse);
        }
        return resourceResponses;
    }
}
