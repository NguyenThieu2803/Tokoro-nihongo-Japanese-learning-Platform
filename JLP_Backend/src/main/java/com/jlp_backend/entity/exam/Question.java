package com.jlp_backend.entity.exam;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.jlp_backend.entity.Level;
import com.jlp_backend.entity.Teacher;
import com.jlp_backend.enums.examEnums.QuestionType;
import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Entity
@Data
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String questionId;

    @ManyToOne
    @JoinColumn(name = "teacher_id", nullable = false)
    Teacher teacher;

    @Column(columnDefinition = "TEXT")
    String questionText;

    @Enumerated(EnumType.STRING)
    QuestionType questionType;

    @ManyToOne
    @JoinColumn(name = "level_id")
    Level level;

    String imageUrl;
    String audioUrl;

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    List<Answer> answers = new ArrayList<>();

    @CreationTimestamp
    Date createdAt;
    @UpdateTimestamp
    Date updatedAt;

    @Column(nullable = false)
    boolean deleted = false;

    @Temporal(TemporalType.TIMESTAMP)
    LocalDateTime deletedAt;
}
