package com.jlp_backend.entity.exam;

import com.jlp_backend.entity.Learner;
import com.jlp_backend.enums.examEnums.SubmissionStatus;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.CreationTimestamp;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Entity
@Data
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
@NoArgsConstructor
@AllArgsConstructor
public class Submission {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String submissionId;

    @ManyToOne
    @JoinColumn(name = "exam_id", nullable = false)
    Exam exam;

    @ManyToOne
    @JoinColumn(name = "learner_id", nullable = false)
    Learner learner;


    @Version
    Long version;
    int score;
    int totalCorrectAnswers;
    int totalQuestions;
    boolean isPassed;
    @Enumerated(EnumType.STRING)
    SubmissionStatus status;

    @CreationTimestamp
    Date createdAt;

    @OneToMany(mappedBy = "submission", cascade = CascadeType.ALL,orphanRemoval = true)
    List<SubmissionDetail> submissionDetails = new ArrayList<>();

    int remainTime;

    int spentTime;
}

