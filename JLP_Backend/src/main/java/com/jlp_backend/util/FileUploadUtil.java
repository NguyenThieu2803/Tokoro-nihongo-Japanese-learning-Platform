package com.jlp_backend.util;

import org.springframework.web.multipart.MultipartFile;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.text.DateFormat;
import java.text.SimpleDateFormat;
import java.util.regex.Matcher;
import java.util.regex.Pattern;


public class FileUploadUtil {

    private FileUploadUtil() {
        throw new IllegalStateException("Utility class");
    }
    public static final Long MAX_FILE_SIZE = 100 * 1024 * 1024L;
    public static final String IMAGE_FILE_PATTERN = "(.*/)*.+\\.(png|jpg|jpeg)$";
    public static final String AUDIO_FILE_PATTERN = "(.*/)*.+\\.(mp3|wav|flac)$";
    public static final String VIDEO_FILE_PATTERN = "(.*/)*.+\\.(mp4|avi|flv|ogg|webm)$";
    public static final String PDF_FILE_PATTERN = "(.*/)*.+\\.(pdf)$";
    public static final String DOC_FILE_PATTERN = "(.*/)*.+\\.(doc|docx)$";
    public static final String PPT_FILE_PATTERN = "(.*/)*.+\\.(ppt|pptx)$";
    public static final String EXCEL_FILE_PATTERN = "(.*/)*.+\\.(xls|xlsx)$";
    public static final String DATE_FORMAT = "yyyyMMddHHmmss";
    public static final String FILE_NAME_FORMAT = "%s_%s";
//check file name extension
    public static boolean isAllowedExtension(final String fileName, final String pattern) {
        final Matcher matcher = Pattern.compile(pattern, Pattern.CASE_INSENSITIVE).matcher(fileName);
        return matcher.matches();
    }

    public static void assertAllowedExtension(MultipartFile file, final String pattern) {
        final long size = file.getSize();
        if (size > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size too large");
        }
        final String fileName = file.getOriginalFilename();
        if (!isAllowedExtension(fileName, pattern)) {
            throw new IllegalArgumentException("Only PNG, JPG, JPEG files are allowed");
        }
    }

    public static String getFileName(final String fileName) {
        final DateFormat dateFormat = new SimpleDateFormat(DATE_FORMAT);
        final String date = dateFormat.format(System.currentTimeMillis());
        return String.format(FILE_NAME_FORMAT, fileName, date);
    }

    public static String extractPublicId(String url) {
        if (url == null) return null;
        try {
            int uploadIndex = url.indexOf("/upload/");
            if (uploadIndex != -1) {
                // Get the path after /upload/
                String path = url.substring(uploadIndex + 8);
                // Remove version
                path = path.replaceAll("^v\\d+/", ""); // Regex: ^v + number + /
                // Delete extension
                path = path.replaceAll("\\.[^.]+$", "");
                return URLDecoder.decode(path, StandardCharsets.UTF_8.toString());
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }
}