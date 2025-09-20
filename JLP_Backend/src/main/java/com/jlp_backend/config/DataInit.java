package com.jlp_backend.config;

import com.jlp_backend.entity.*;
import com.jlp_backend.entity.forum.Category;
import com.jlp_backend.enums.Expertise;
import com.jlp_backend.enums.RequestTeacherStatus;
import com.jlp_backend.repository.*;
import com.jlp_backend.service.ForumPostInitializerService;
import com.jlp_backend.service.WalletService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class DataInit implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final LevelRepository levelRepository;
    private final LearnerRepository learnerRepository;
    private final TeacherRepository teacherRepository;
    private final CategoryRepository categoryRepository;
    private final WalletService walletService;
    private final WithdrawalPercentageRepository withdrawalPercentageRepository;
    private final ForumPostInitializerService forumPostInitializerService;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // khởi tạo category
        if (categoryRepository.findByName("Chưa phân loại") == null && categoryRepository.findAll().size() < 5) {
            String[] categories = {"Chưa phân loại", "Việc Làm", "Văn Hóa", "Giáo Dục", "Du Lịch"};
            for (int i = 0; i <= 4; i++) {
                Category category = new Category();
                category.setName(categories[i]);
                category.setDescription("Null");
                categoryRepository.save(category);
            }
        }

        // Khởi tạo WithdrawalPercentage cho TEACHER và LEARNER
        if (withdrawalPercentageRepository.findByRole("TEACHER").isEmpty()) {
            WithdrawalPercentage teacherPercentage = WithdrawalPercentage.builder()
                    .role("TEACHER")
                    .percentage(15.0)
                    .description("Withdrawal percentage for teachers")
                    .build();
            withdrawalPercentageRepository.save(teacherPercentage);
        }

        if (withdrawalPercentageRepository.findByRole("LEARNER").isEmpty()) {
            WithdrawalPercentage learnerPercentage = WithdrawalPercentage.builder()
                    .role("LEARNER")
                    .percentage(15.0)
                    .description("Withdrawal percentage for learners")
                    .build();
            withdrawalPercentageRepository.save(learnerPercentage);
        }
        // Khởi tạo roles
        if (roleRepository.findByName(com.jlp_backend.enums.Role.ADMIN.name()).isEmpty()) {
            Role adminRole = new Role(com.jlp_backend.enums.Role.ADMIN.name(), "Quyền quản trị");
            roleRepository.save(adminRole);
        }

        if (roleRepository.findByName(com.jlp_backend.enums.Role.LEARNER.name()).isEmpty()) {
            Role learnerRole = new Role(com.jlp_backend.enums.Role.LEARNER.name(), "Quyền người học");
            roleRepository.save(learnerRole);
        }

        if (roleRepository.findByName(com.jlp_backend.enums.Role.TEACHER.name()).isEmpty()) {
            Role teacherRole = new Role(com.jlp_backend.enums.Role.TEACHER.name(), "Quyền giáo viên");
            roleRepository.save(teacherRole);
        }

        // Khởi tạo users
        if (userRepository.findByEmail("ht@gmail.com").isEmpty()) {
            User adminUser = new User();
            adminUser.setEmail("ht@gmail.com");
            // Password: 123456
            adminUser.setPassword(passwordEncoder.encode("123456"));
            adminUser.setFirstName("Nguyễn Tấn");
            adminUser.setLastName("Dũng");
            adminUser.setRoles(Set.of(roleRepository.findByName("ADMIN").orElseThrow()));
            adminUser.setStatus(true);
            userRepository.save(adminUser);
            walletService.createWallet(adminUser.getUserId());
        }


        if (userRepository.findByEmail("tn@gmail.com").isEmpty()) {
            User learnerUser = new User();
            learnerUser.setEmail("tn@gmail.com");
            // Password: 123456
            learnerUser.setPassword(passwordEncoder.encode("123456"));
            learnerUser.setStatus(true);
            learnerUser.setFirstName("Hữu");
            learnerUser.setLastName("バカゾロ");
            learnerUser.setAvatar("https://res.cloudinary.com/dpmh4nzee/image/upload/v1745595984/learnerdemo_pvtsb7.jpg");
            learnerUser.setRoles(Set.of(roleRepository.findByName("LEARNER").orElseThrow()));
            userRepository.save(learnerUser);
            Learner learner = new Learner();
            learner.setUser(learnerUser);
            learnerRepository.save(learner);
            forumPostInitializerService.createPostDemo(learner.getUser().getUserId());
            walletService.createWallet(learner.getUser().getUserId());
        }

        if (userRepository.findByEmail("tl@gmail.com").isEmpty()) {
            try {
                // Tạo đối tượng User mới
                User teacherUser = new User();
                teacherUser.setEmail("tl@gmail.com");
                // Mật khẩu đã mã hóa (ví dụ: "123456" đã được mã hóa bằng BCrypt)
                teacherUser.setPassword(passwordEncoder.encode("123456"));
                teacherUser.setRoles(Set.of(roleRepository.findByName("TEACHER").orElseThrow()));
                teacherUser.setAvatar("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRy15VK_d6NC3IRh1D-AVFH-foy63CXJ3zKcQ&s");
                teacherUser.setStatus(true);
                // Add missing required User fields
                teacherUser.setFirstName("Teacher");
                teacherUser.setLastName("Demo");
//                teacherUser.setEnabled(true);
                userRepository.save(teacherUser);

                // Tạo đối tượng Teacher mới
                Teacher teacher = new Teacher();
                teacher.setUser(teacherUser);

                // Cập nhật thông tin bổ sung cho Teacher
                teacher.setVideoUrl("https://www.youtube.com/watch?v=MK3jkcQGbmI");
                teacher.setStatus(RequestTeacherStatus.APPROVED);
                teacher.setSubmittedAt(new Date());
                teacher.setReviewedAt(new Date());


                // Thiết lập chuyên môn (expertise) mặc định
                teacher.setExpertise(Set.of(
                        Expertise.JLPT_N2,
                        Expertise.CONVERSATIONAL,
                        Expertise.BUSINESS,
                        Expertise.JAPANESE_CULTURE)
                );

                // Thiết lập các hình ảnh chứng chỉ (nếu cần)
                teacher.setIdCardImages(List.of("https://example.com/id_card_image.jpg"));
                teacher.setCertificateImages(List.of("https://example.com/certificate_image.jpg"));

                // Save Teacher object and print confirmation
                Teacher savedTeacher = teacherRepository.save(teacher);
                System.out.println("Teacher saved successfully with ID: " + savedTeacher.getTeacherId());
//                tạo ví
                walletService.createWallet(savedTeacher.getUser().getUserId());
            } catch (Exception e) {
                System.err.println("Error saving teacher: " + e.getMessage());
                e.printStackTrace();
            }
        }


        // Fix the duplicate level saving issue
        List<String> levelNames = Arrays.asList("N1", "N2", "N3", "N4", "N5");
        for (String levelName : levelNames) {
            if (levelRepository.getLevelByLevelName(levelName).isEmpty()) {
                Level level = new Level();
                level.setLevelName(levelName);
                levelRepository.save(level);
            }
        }
    }

}

