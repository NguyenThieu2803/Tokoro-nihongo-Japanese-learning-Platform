package com.jlp_backend.service;


import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.jlp_backend.enums.FileType;
import com.jlp_backend.util.FileUploadUtil;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CloudinaryService {

    private final Cloudinary cloudinary;
    private static final Logger logger = LoggerFactory.getLogger(CloudinaryService.class);

    // Re-structured the method to upload file to Cloudinary
    public Map<String, Object> uploadFile(MultipartFile file, String oldFileId, FileType fileType) throws IOException {
        if (oldFileId != null && !oldFileId.isEmpty()) {
            deleteFile(oldFileId, fileType);
        }

        String fileName = FileUploadUtil.getFileName(file.getOriginalFilename());
        validateFile(file, fileName, fileType);

        String folder = getUploadFolder(fileType);
        String newFileName = FileUploadUtil.getFileName(fileName);

        logger.info("Đang tải file lên Cloudinary: filename={}, folder={}, resource_type={}",
                fileName, folder, getResourceType(fileType));

        Map<String, Object> uploadResult = cloudinary.uploader().upload(file.getBytes(),
                ObjectUtils.asMap(
                        "folder", folder,
                        "resource_type", getResourceType(fileType),
                        "public_id", newFileName
                ));

        logger.info("Kết quả tải lên: {}", uploadResult);
        return uploadResult;
    }

    // Delete file from Cloudinary
    public void deleteFile(String publicId, FileType fileType) {
        if (publicId == null || publicId.isEmpty()) return;

        String resourceType = getResourceType(fileType);
        try {
            Map result = cloudinary.uploader().destroy(publicId, ObjectUtils.asMap(
                    "resource_type", resourceType,
                    "invalidate", true // Xoá khỏi CDN cache
            ));

            logger.info("Deleted file: {} - Result: {}", publicId, result);
        } catch (Exception e) {
            logger.error("Failed to delete file: {} with type: {}", publicId, fileType, e);
        }
    }


    // Check if the file is valid
    private void validateFile(MultipartFile file, String fileName, FileType fileType) throws IOException {
        switch (fileType) {
            case IMAGE -> {
                FileUploadUtil.isAllowedExtension(fileName, FileUploadUtil.IMAGE_FILE_PATTERN);
                FileUploadUtil.assertAllowedExtension(file, FileUploadUtil.IMAGE_FILE_PATTERN);
            }
            case AUDIO -> {
                FileUploadUtil.isAllowedExtension(fileName, FileUploadUtil.AUDIO_FILE_PATTERN);
                FileUploadUtil.assertAllowedExtension(file, FileUploadUtil.AUDIO_FILE_PATTERN);
            }
            case VIDEO -> {
                FileUploadUtil.isAllowedExtension(fileName, FileUploadUtil.VIDEO_FILE_PATTERN);
                FileUploadUtil.assertAllowedExtension(file, FileUploadUtil.VIDEO_FILE_PATTERN);
            }
            case PDF -> {
                FileUploadUtil.isAllowedExtension(fileName, FileUploadUtil.PDF_FILE_PATTERN);
                FileUploadUtil.assertAllowedExtension(file, FileUploadUtil.PDF_FILE_PATTERN);
            }
            case DOC -> {
                FileUploadUtil.isAllowedExtension(fileName, FileUploadUtil.DOC_FILE_PATTERN);
                FileUploadUtil.assertAllowedExtension(file, FileUploadUtil.DOC_FILE_PATTERN);
            }
            case PPT -> {
                FileUploadUtil.isAllowedExtension(fileName, FileUploadUtil.PPT_FILE_PATTERN);
                FileUploadUtil.assertAllowedExtension(file, FileUploadUtil.PPT_FILE_PATTERN);
            }
            case EXCEL -> {
                FileUploadUtil.isAllowedExtension(fileName, FileUploadUtil.EXCEL_FILE_PATTERN);
                FileUploadUtil.assertAllowedExtension(file, FileUploadUtil.EXCEL_FILE_PATTERN);
            }
            default -> throw new IllegalArgumentException("Unsupported file type");
        }
    }


    // Identifies the resource type to upload the file as
    private String getResourceType(FileType fileType) {
        return switch (fileType) {
            case IMAGE -> "image";
            case AUDIO -> "video";
            case VIDEO -> "video";
            case PDF, DOC, PPT, EXCEL -> "raw";
            default -> throw new IllegalArgumentException("Unsupported file type");
        };
    }


    // Identifies the folder to upload the file to
    private String getUploadFolder(FileType fileType) {
        return switch (fileType) {
            case IMAGE -> "user_images";
            case AUDIO -> "user_audio";
            case VIDEO -> "user_videos";
            case PDF, DOC, PPT, EXCEL -> "user_documents";
            default -> "user_other";
        };
    }
}
