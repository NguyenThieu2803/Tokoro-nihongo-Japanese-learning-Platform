package com.jlp_backend.entity.exam;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.jlp_backend.entity.Level;
import com.jlp_backend.entity.Teacher;
import com.jlp_backend.enums.examEnums.ExamType;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;

@Entity
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class Exam {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String examId;

    @ManyToOne
    @JoinColumn(name = "teacher_id")
    Teacher teacher;

    String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    ExamType type; // JLPT, Quiz, Practice

    @ManyToOne
    @JoinColumn(name = "level_id")
    Level level;

    int totalQuestions;
    int timeLimit;
    String listeningAudioUrl;

    @OneToMany(mappedBy = "exam", cascade = CascadeType.ALL)
    @JsonManagedReference
    List<QuestionExam> questionExams;

    @CreationTimestamp
    Date createdAt;

    @Column(nullable = false)
    boolean deleted = false;

    @Temporal(TemporalType.TIMESTAMP)
    LocalDateTime deletedAt;
}
