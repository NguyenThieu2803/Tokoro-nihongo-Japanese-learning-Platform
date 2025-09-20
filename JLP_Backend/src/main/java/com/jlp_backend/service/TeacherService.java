package com.jlp_backend.service;

import com.jlp_backend.dto.CourseDetailDto;
import com.jlp_backend.dto.TeacherRoleReviewDTO;
import com.jlp_backend.dto.request.TeacherRoleRequestResponseDTO;
import com.jlp_backend.dto.request.TeacherRoleRequestSubmitDTO;
import com.jlp_backend.dto.response.FeedbackResponse;
import com.jlp_backend.dto.response.TeacherDetailResponse;
import com.jlp_backend.dto.response.TeacherResponse;
import com.jlp_backend.dto.response.UserResponseDTO;
import com.jlp_backend.entity.*;
import com.jlp_backend.dto.request.*;
import com.jlp_backend.dto.response.*;
import com.jlp_backend.entity.Course;
import com.jlp_backend.entity.Feedback;
import com.jlp_backend.entity.Teacher;
import com.jlp_backend.entity.User;
import com.jlp_backend.enums.Expertise;
import com.jlp_backend.enums.FileType;
import com.jlp_backend.enums.RequestTeacherStatus;
import com.jlp_backend.repository.*;
import com.jlp_backend.util.FileUploadUtil;
import jakarta.mail.internet.MimeMessage;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;


import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;
import java.time.ZoneOffset;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class TeacherService {
    private final TeacherRepository teacherRepository;
    private final CourseRepository courseRepository;
    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CloudinaryService cloudinaryService;
    private final Logger log = LoggerFactory.getLogger(TeacherService.class);
    private final JavaMailSender javaMailSender;
    private final RoomRepository roomRepository;
    private final WalletRepository walletRepository;
    private final LearnerRepository learnerRepository;
    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;

    public List<TeacherResponse> getAllTeachers() {
        return teacherRepository.findAllByStatus(RequestTeacherStatus.APPROVED).stream()
                .map(this::convertToDto)
                .sorted(Comparator.comparingDouble(TeacherResponse::getRating).reversed())
                .toList();
    }


    public TeacherDetailResponse getTeacherById(String id) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Teacher not found"));
        // Get courses for the teacher
        List<Course> completedCourses = roomRepository.findUnbookedOrCompletedCoursesByTeacher(teacher);

        // Sort courses by avgRating and numberOfBookings in descending order
        List<TeacherDetailResponse.CourseDto> sortedCourses = completedCourses.stream()
                .map(this::mapCourseToCourseDto)
                .sorted(Comparator.comparingDouble(TeacherDetailResponse.CourseDto::getAvgRating).reversed()
                        .thenComparingInt(TeacherDetailResponse.CourseDto::getNumberOfBookings).reversed())
                .toList();

        // Create teacher detail response
        return TeacherDetailResponse.builder()
                .teacher(buildTeacherDetailDto(teacher))
                .courses(sortedCourses)
                .build();
    }

    public void updateTeacherExpertise(String userId, ExpertiseUpdateRequest expertiseUpdateRequest) {
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        // Convert from Set<String> to Set<Expertise> (Enum)
        Set<Expertise> expertises = expertiseUpdateRequest.getExpertises().stream()
                .map(Expertise::valueOf)
                .collect(Collectors.toSet());

        //Update teacher's expertise
        teacher.setExpertise(expertises);

        // Save teacher with updated expertise
        teacherRepository.save(teacher);
    }

    public Map<String, String> getAllExpertise() {
        return Stream.of(Expertise.values())
                .collect(Collectors.toMap(
                        Enum::name,
                        Expertise::getDisplayName
                ));
    }

    public List<Map<String, String>> getExpertiseByTeacher(String userId) {
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new EntityNotFoundException("Teacher not found"));
        Set<Expertise> expertiseSet = teacher.getExpertise();
        List<Map<String, String>> expertiseList = new ArrayList<>();

        for (Expertise expertise : expertiseSet) {
            Map<String, String> item = new HashMap<>();
            item.put("name", expertise.name());
            item.put("displayName", expertise.getDisplayName());
            expertiseList.add(item);
        }

        return expertiseList;
    }

    public List<String> saveFilesLocal(List<MultipartFile> files, String subFolder) {
        List<String> filePaths = new ArrayList<>();
        String uploadPath = System.getProperty("user.dir") + "\\uploads\\" + subFolder + "\\";
        File dir = new File(uploadPath);
        if (!dir.exists()) dir.mkdirs();

        for (MultipartFile file : files) {
            if (!file.isEmpty()) {
                try {
                    String contentType = file.getContentType();
                    if (contentType == null || !contentType.startsWith("image/")) {
                        throw new IllegalArgumentException("Permission denied: file is not an image");
                    }
                    try {
                        BufferedImage bufferedImage = ImageIO.read(file.getInputStream());
                        if (bufferedImage == null) {
                            throw new IllegalArgumentException("File not an image");
                        }
                    } catch (IOException e) {
                        throw new IllegalArgumentException("No Read ", e);
                    }
                    String filename = UUID.randomUUID() + "_" + Objects.requireNonNull(file.getOriginalFilename()).replaceAll("[^a-zA-Z0-9\\.\\-]", "_");
                    File dest = new File(uploadPath + filename);
                    file.transferTo(dest);
                    filePaths.add("/secure-files/" + subFolder + "/" + filename);
                } catch (IOException e) {
                    throw new RuntimeException("Không lưu được file", e);
                }
            }
        }
        return filePaths;
    }

    public TeacherRoleRequestResponseDTO submitRoleChangeRequest(String userId, List<MultipartFile> cccdFiles, List<MultipartFile> certificateFiles) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found in database"));

        if (teacherRepository.existsByUser_UserIdAndStatus(user.getUserId(), RequestTeacherStatus.PENDING)) {
            throw new IllegalStateException("You already have a pending request");
        }

        boolean isLearner = user.getRoles().stream()
                .anyMatch(role -> role.getName().equals("LEARNER"));
        if (!isLearner) {
            throw new IllegalStateException("Only learners can request to become teachers");
        }
        TeacherRoleRequestSubmitDTO submitDTO = TeacherRoleRequestSubmitDTO.builder()
                .cccd(cccdFiles != null ? cccdFiles : Collections.emptyList())
                .certificate(certificateFiles != null ? certificateFiles : Collections.emptyList())
                .build();

        List<String> cccdUrls = saveFilesLocal(submitDTO.getCccd(), "cccd");
        List<String> certificateUrls = saveFilesLocal(submitDTO.getCertificate(), "certificate");

        Teacher teacher = teacherRepository.findByUser(user).orElse(new Teacher());
        teacher.setUser(user);
        teacher.setIdCardImages(cccdUrls);
        teacher.setCertificateImages(certificateUrls);
        teacher.setStatus(RequestTeacherStatus.PENDING);
        teacher.setSubmittedAt(new Date());

        Teacher savedTeacher = teacherRepository.save(teacher);
        return mapToRoleRequestResponseDTO(savedTeacher);
    }

    // Get list of role change requests
    public List<TeacherRoleRequestResponseDTO> getRoleChangeRequests(int page, int size, String status) {
        PageRequest pageable = PageRequest.of(page, size);
        Page<Teacher> teacherPage = status != null
                ? teacherRepository.findByStatus(RequestTeacherStatus.valueOf(status), pageable)
                : teacherRepository.findAll(pageable);

        return teacherPage.getContent().stream()
                .map(this::mapToRoleRequestResponseDTO)
                .toList();
    }

    // Get role change request by ID
    public TeacherRoleRequestResponseDTO getRoleChangeRequestById(String teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new EntityNotFoundException("Teacher request not found"));
        return mapToRoleRequestResponseDTO(teacher);
    }

    // Review role change request
    public void reviewRoleChangeRequest(String teacherId, TeacherRoleReviewDTO reviewDTO) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new EntityNotFoundException("Teacher request not found"));

        if (!teacher.getStatus().equals(RequestTeacherStatus.PENDING)) {
            throw new IllegalStateException("Request already reviewed");
        }

        if (!List.of("APPROVED", "REJECTED").contains(reviewDTO.getStatus())) {
            throw new IllegalArgumentException("Invalid status");
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = authentication.getPrincipal() instanceof UserDetails
                ? ((UserDetails) authentication.getPrincipal()).getUsername()
                : authentication.getPrincipal().toString();

        User reviewer = userRepository.findByEmail(currentUsername)
                .orElseThrow(() -> new EntityNotFoundException("Reviewer not found"));

        boolean isAdmin = reviewer.getRoles().stream()
                .anyMatch(role -> role.getName().equals("ADMIN"));
        if (!isAdmin) {
            throw new IllegalStateException("Reviewer does not have ADMIN role");
        }

        teacher.setStatus(RequestTeacherStatus.valueOf(reviewDTO.getStatus()));
        teacher.setReviewedAt(new Date());
        teacherRepository.save(teacher);

        if ("APPROVED".equals(reviewDTO.getStatus())) {
            User user = teacher.getUser();
            com.jlp_backend.entity.Role teacherRole = roleRepository.findByName(com.jlp_backend.enums.Role.TEACHER.name())
                    .orElseThrow(() -> new RuntimeException("Role not found"));

            if (!user.getRoles().contains(teacherRole)) {
                user.getRoles().add(teacherRole);
                userRepository.save(user);
            }
            sendApprovalEmail(user);
        }
    }

    // Delete role change request
    @Transactional
    public void deleteRoleChangeRequest(String teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new EntityNotFoundException("Teacher request not found"));
        User user = teacher.getUser();
        // remove teacher role in user
        Role teacherRole = roleRepository.findByName(com.jlp_backend.enums.Role.TEACHER.name())
                .orElseThrow(() -> new RuntimeException("Role not found"));
        if (user.getRoles().contains(teacherRole)) {
            user.getRoles().remove(teacherRole);
            userRepository.save(user);
        }
        // Remove teacher Pending request
        if (teacher.getStatus().equals(RequestTeacherStatus.PENDING)) {
            teacherRepository.delete(teacher);
        }
        walletRepository.deleteByUserUserId(user.getUserId());
        learnerRepository.deleteByUser_UserId(user.getUserId());
        courseRepository.deleteByTeacher(teacher);
        examRepository.deleteByTeacher(teacher);
        feedbackRepository.deleteByTeacher(teacher);
        teacherRepository.delete(teacher);
        questionRepository.deleteByTeacher(teacher);

    }

    // Modified helper method
    private TeacherRoleRequestResponseDTO mapToRoleRequestResponseDTO(Teacher teacher) {
        User user = teacher.getUser();
        UserResponseDTO userDTO = UserResponseDTO.builder()
                .userId(user.getUserId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .address(user.getAddress())
                .country(user.getCountry())
                .build();

        return TeacherRoleRequestResponseDTO.builder()
                .teacherId(teacher.getTeacherId())
                .cccd(teacher.getIdCardImages())
                .certificate(teacher.getCertificateImages())
                .status(teacher.getStatus().name())
                .submittedAt(teacher.getSubmittedAt())
                .reviewedAt(teacher.getReviewedAt())
                .user(userDTO)
                .build();
    }

    private TeacherResponse convertToDto(Teacher teacher) {
        int courseCount = courseRepository.countCoursesAvailableByTeacher(teacher);
        Double avgPrice = courseRepository.getAveragePriceByTeacher(teacher);
        double rating = feedbackRepository.getAverageRatingByTeacher(teacher);
        // Handle null value if no courses exist
        double averagePrice = avgPrice != null ? avgPrice : 0.0;

        return TeacherResponse.builder()
                .teacherId(teacher.getTeacherId())
                .teacherName(teacher.getUser().getFirstName() + " " + teacher.getUser().getLastName())
                .country(teacher.getUser().getCountry())
                .description(teacher.getDescription())
                .rating(rating)
                .videoUrl(teacher.getVideoUrl())
                .avatarUrl(teacher.getUser().getAvatar())
                .expertises(teacher.getExpertise().stream()
                        .map(Expertise::getDisplayName)
                        .toList())
                .courseDetails(new CourseDetailDto(courseCount, averagePrice, "VND"))
                .build();
    }

    private TeacherDetailResponse.TeacherDetailDto buildTeacherDetailDto(Teacher teacher) {
        return TeacherDetailResponse.TeacherDetailDto.builder()
                .teacherId(teacher.getTeacherId())
                .name(teacher.getUser().getFirstName() + " " + teacher.getUser().getLastName())
                .email(teacher.getUser().getEmail())
                .country(teacher.getUser().getCountry())
                .address(teacher.getUser().getAddress())
                .phoneNumber(teacher.getUser().getPhoneNumber())
                .gender(teacher.getUser().getGender())
                .certificates(teacher.getCertificateImages())
                .description(teacher.getDescription())
                .videoUrl(teacher.getVideoUrl())
                .avatarUrl(teacher.getUser().getAvatar())
                .expertises(teacher.getExpertise().stream().toList())
                .build();
    }

    private TeacherDetailResponse.CourseDto mapCourseToCourseDto(Course course) {
        double avgRating = feedbackRepository.getAverageRatingByCourse(course);
        int numberOfBookings = roomRepository.countBookingsByCourse(course);
        List<Feedback> feedbacks = feedbackRepository.findByCourse(course);
        return TeacherDetailResponse.CourseDto.builder()
                .courseId(course.getCourseId())
                .title(course.getTitle())
                .description(course.getDescription())
                .price(course.getPrice())
                .benefits(course.getBenefits())
                .introUrl(course.getIntroUrl())
                .durationWeeks(course.getDurationWeeks())
                .avgRating(avgRating)
                .numberOfBookings(numberOfBookings)
                .schedules(course.getSampleSchedules())
                .feedbacks(feedbacks.stream()
                        .map(feedback -> new FeedbackResponse(
                                feedback.getFeedbackId(),
                                feedback.getRating(),
                                feedback.getComment(),
                                feedback.getLearner().getUser().getFirstName() + " " + feedback.getLearner().getUser().getLastName(),
                                feedback.getCourse().getTitle(),
                                Date.from(feedback.getCreatedAt().toInstant(ZoneOffset.UTC)))
                        ).toList())
                .build();
    }

    private List<String> uploadFiles(List<MultipartFile> files, FileType fileType) {
        List<String> urls = new ArrayList<>();
        if (files == null || files.isEmpty()) {
            return urls;
        }
        for (MultipartFile file : files) {
            if (file != null && !file.isEmpty()) {
                log.info("File name: {}, size: {} bytes", file.getOriginalFilename(), file.getSize());
                try {
                    Map<String, Object> uploadResult = cloudinaryService.uploadFile(file, null, fileType);
                    String secureUrl = (String) uploadResult.get("secure_url");
                    if (secureUrl != null) {
                        urls.add(secureUrl);
                    } else {
                        log.warn("Cloudinary returned null URL for file: {}", file.getOriginalFilename());
                    }
                } catch (IOException e) {
                    log.error("Failed to upload file {} to Cloudinary: {}", file.getOriginalFilename(), e.getMessage());
                    throw new IllegalArgumentException("Failed to upload file to Cloudinary: " + e.getMessage());
                }
            }
        }
        return urls;
    }

    private void sendApprovalEmail(User user) {
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setTo(user.getEmail());
            helper.setSubject("Thông báo xác nhận vai trò giáo viên");
            helper.setText(
                    "<h3>Hello " + user.getFirstName() + " " + user.getLastName() + ",</h3>" +
                            "<p>Congratulations! You have been approved as a teacher on our system.</p>" +
                            "<p>Your status has been updated to \"APPROVED\". You can now start using the features available to teachers.</p>" +
                            "<p>Best regards,<br/>The Administration Team</p>",
                    true
            );
            javaMailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send email: " + e.getMessage());
        }
    }

    //    getUserByTeachId
    public User getUserByTeacherId(String teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new EntityNotFoundException("Teacher not found"));
        return teacher.getUser();
    }

    public TeacherProfileResponse getTeacherProfile(String userId) {
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found with userId: " + userId));

        Teacher teacher = teacherRepository.findByUser_UserId(user.getUserId())
                .orElseThrow(() -> new EntityNotFoundException("Teacher profile not found for userId: " + userId));

        return getTeacherProfileResponse(user, teacher);
    }

    private TeacherProfileResponse getTeacherProfileResponse(User user, Teacher teacher) {
        return TeacherProfileResponse.builder()
                .avatarUrl(user.getAvatar())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .address(user.getAddress())
                .country(user.getCountry())
                .gender(user.getGender())
                .level(user.getLevel())
                .idCardImages(teacher.getIdCardImages())
                .certificateImages(teacher.getCertificateImages())
                .videoUrl(teacher.getVideoUrl())
                .description(teacher.getDescription())
                .status(teacher.getStatus())
                .expertises(teacher.getExpertise())
                .build();
    }

    public TeacherProfileResponse updateTeacherProfile(String userId, TeacherProfileUpdateRequest updateDTO) {
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy người dùng với userId: " + userId));
        Teacher teacher = teacherRepository.findByUser_UserId(user.getUserId())
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy hồ sơ giáo viên cho userId: " + userId));

        boolean isTeacher = user.getRoles().stream()
                .anyMatch(role -> role.getName().equals("TEACHER"));
        if (!isTeacher) {
            throw new IllegalStateException("Người dùng không có quyền cập nhật hồ sơ giáo viên");
        }

        if (updateDTO.getAvatarFile() != null && !updateDTO.getAvatarFile().isEmpty() && user.getAvatar() != null) {
            String publicId = FileUploadUtil.extractPublicId(user.getAvatar());
            if (publicId != null) {
                cloudinaryService.deleteFile(publicId, FileType.IMAGE);
            }
        }
        if (updateDTO.getAvatarFile() != null && !updateDTO.getAvatarFile().isEmpty()) {
            List<String> avatarUrls = uploadFiles(Collections.singletonList(updateDTO.getAvatarFile()), FileType.IMAGE);
            if (!avatarUrls.isEmpty()) {
                user.setAvatar(avatarUrls.getFirst());
            }
        }

        if (updateDTO.getFirstName() != null && !updateDTO.getFirstName().isBlank()) {
            user.setFirstName(updateDTO.getFirstName());
        }
        if (updateDTO.getLastName() != null && !updateDTO.getLastName().isBlank()) {
            user.setLastName(updateDTO.getLastName());
        }
        if (updateDTO.getPhoneNumber() != null && !updateDTO.getPhoneNumber().isBlank()) {
            user.setPhoneNumber(updateDTO.getPhoneNumber());
        }
        if (updateDTO.getAddress() != null && !updateDTO.getAddress().isBlank()) {
            user.setAddress(updateDTO.getAddress());
        }
        if (updateDTO.getCountry() != null && !updateDTO.getCountry().isBlank()) {
            user.setCountry(updateDTO.getCountry());
        }
        if (updateDTO.getGender() != null) {
            user.setGender(updateDTO.getGender());
        }

        if (updateDTO.getVideoFile() != null && !updateDTO.getVideoFile().isEmpty() && teacher.getVideoUrl() != null) {
            String publicId = FileUploadUtil.extractPublicId(teacher.getVideoUrl());
            if (publicId != null) {
                cloudinaryService.deleteFile(publicId, FileType.VIDEO);
            }
        }
        if (updateDTO.getVideoFile() != null && !updateDTO.getVideoFile().isEmpty()) {
            List<String> videoUrls = uploadFiles(Collections.singletonList(updateDTO.getVideoFile()), FileType.VIDEO);
            if (!videoUrls.isEmpty()) {
                teacher.setVideoUrl(videoUrls.get(0));
            }
        }

        if (updateDTO.getDescription() != null && !updateDTO.getDescription().isBlank()) {
            teacher.setDescription(updateDTO.getDescription());
        }

        userRepository.save(user);
        teacherRepository.save(teacher);

        return getTeacherProfileResponse(user, teacher);
    }

    public TeacherProfileResponse updateTeacherDocuments(String userId, TeacherDocumentsUpdateRequest updateRequest) {
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy người dùng với userId: " + userId));
        Teacher teacher = teacherRepository.findByUser_UserId(user.getUserId())
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy hồ sơ giáo viên cho userId: " + userId));

        boolean isTeacher = user.getRoles().stream()
                .anyMatch(role -> role.getName().equals("TEACHER"));
        if (!isTeacher) {
            throw new IllegalStateException("Người dùng không có quyền cập nhật hồ sơ giáo viên");
        }

        // Khởi tạo danh sách ảnh hiện tại (nếu chưa có thì tạo danh sách rỗng)
        List<String> currentIdCardImages = teacher.getIdCardImages() != null ? new ArrayList<>(teacher.getIdCardImages()) : new ArrayList<>();
        List<String> currentCertificateImages = teacher.getCertificateImages() != null ? new ArrayList<>(teacher.getCertificateImages()) : new ArrayList<>();

        // Xử lý xóa ảnh CMND/CCCD được chỉ định
        if (updateRequest.getIdCardImagesToDelete() != null && !updateRequest.getIdCardImagesToDelete().isEmpty()) {
            for (String urlToDelete : updateRequest.getIdCardImagesToDelete()) {
                String publicId = FileUploadUtil.extractPublicId(urlToDelete);
                if (publicId != null) {
                    cloudinaryService.deleteFile(publicId, FileType.IMAGE);
                }
                currentIdCardImages.remove(urlToDelete);
            }
        }

        // Xử lý xóa ảnh chứng chỉ được chỉ định
        if (updateRequest.getCertificateImagesToDelete() != null && !updateRequest.getCertificateImagesToDelete().isEmpty()) {
            for (String urlToDelete : updateRequest.getCertificateImagesToDelete()) {
                String publicId = FileUploadUtil.extractPublicId(urlToDelete);
                if (publicId != null) {
                    cloudinaryService.deleteFile(publicId, FileType.IMAGE);
                }
                currentCertificateImages.remove(urlToDelete);
            }
        }

        // Xử lý ảnh CMND/CCCD mới (thêm vào danh sách hiện tại)
        if (updateRequest.getIdCardImages() != null && !updateRequest.getIdCardImages().isEmpty()) {
            List<String> idCardUrls = uploadFiles(updateRequest.getIdCardImages(), FileType.IMAGE);
            System.out.println("ID Card URLs: " + idCardUrls);
            currentIdCardImages.addAll(idCardUrls);
            teacher.setIdCardImages(currentIdCardImages);
        }

        // Xử lý ảnh chứng chỉ mới (thêm vào danh sách hiện tại)
        if (updateRequest.getCertificateImages() != null && !updateRequest.getCertificateImages().isEmpty()) {
            List<String> certificateUrls = uploadFiles(updateRequest.getCertificateImages(), FileType.IMAGE);
            currentCertificateImages.addAll(certificateUrls);
            teacher.setCertificateImages(currentCertificateImages);
        }

        teacherRepository.save(teacher);

        // Trả về profile đã cập nhật
        return getTeacherProfileResponse(user, teacher);
    }
}

