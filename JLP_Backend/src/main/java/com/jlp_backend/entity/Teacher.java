package com.jlp_backend.entity;

import com.jlp_backend.entity.exam.Exam;
import com.jlp_backend.entity.exam.Question;
import com.jlp_backend.enums.Expertise;
import com.jlp_backend.enums.RequestTeacherStatus;
import jakarta.persistence.*;
import jdk.jfr.Timestamp;
import lombok.AccessLevel;
import lombok.Data;
import lombok.ToString;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.*;

@Entity
@Data
@Table(name = "teacher")
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Teacher {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "teacher_id", nullable = false, updatable = false)
    String teacherId;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    User user;

    @ElementCollection
    @CollectionTable(name = "id_card_images", joinColumns = @JoinColumn(name = "teacher_id"))
    @Column(name = "id_card_image", columnDefinition = "LONGTEXT")
    List<String> idCardImages = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "certificate_images", joinColumns = @JoinColumn(name = "teacher_id"))
    @Column(name = "certificate_image", columnDefinition = "LONGTEXT")
    List<String> certificateImages = new ArrayList<>();


    @Column(name = "videoUrl", length = 512)
    String videoUrl;

    @Column(name = "description", columnDefinition = "TEXT")
    String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    RequestTeacherStatus status = RequestTeacherStatus.PENDING;

    @Column(name = "created_at")
    LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "submitted_at")
    @Timestamp
    Date submittedAt;

    @Column(name = "reviewed_at")
    @Timestamp
    Date reviewedAt;

    @OneToMany(mappedBy = "teacher", cascade = CascadeType.ALL, orphanRemoval = true)
    List<Question> questions = new ArrayList<>();

    @OneToMany(mappedBy = "teacher", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    List<Exam> exams;

    @ElementCollection(targetClass = Expertise.class)
    @CollectionTable(name = "teacher_expertise", joinColumns = @JoinColumn(name = "teacher_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "expertise", length = 50)
    Set<Expertise> expertise = new HashSet<>();
}
