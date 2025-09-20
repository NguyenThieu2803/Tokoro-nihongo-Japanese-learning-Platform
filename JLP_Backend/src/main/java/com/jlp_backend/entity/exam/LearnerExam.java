package com.jlp_backend.entity.exam;

import com.jlp_backend.entity.Learner;
import com.jlp_backend.entity.Room;
import com.jlp_backend.enums.examEnums.ExamStatus;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
@NoArgsConstructor
@AllArgsConstructor
public class LearnerExam {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "learner_exam_id", nullable = false, updatable = false)
    String learnerExamId;

    @ManyToOne
    @JoinColumn(name = "exam_id", nullable = false)
    Exam exam;

    @ManyToOne
    @JoinColumn(name = "learner_id", nullable = false)
    Learner learner;

    @ManyToOne
    @JoinColumn(name = "room_id", nullable = false)
    Room room;

    @Enumerated(EnumType.STRING)
    ExamStatus examStatus;

    @Temporal(TemporalType.TIMESTAMP)
    LocalDateTime startedAt;

    @Temporal(TemporalType.TIMESTAMP)
    LocalDateTime endedAt;

    int submittedCount;

    boolean allowViewDetail;

    int submissionCount;
}
