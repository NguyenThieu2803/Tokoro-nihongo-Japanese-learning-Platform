package com.jlp_backend.entity.exam;

import com.jlp_backend.enums.examEnums.QuestionType;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Builder
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class QuestionExam {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "question_exam_id", nullable = false, updatable = false)
    String questionExamId;

    @ManyToOne
    @JoinColumn(name = "exam_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    Exam exam;

    @ManyToOne
    @JoinColumn(name = "question_id", nullable = false)
    Question question;


    int orderIndex; // Tổng thứ tự trong đề thi
    int sectionOrderIndex; // Thứ tự trong từng section

    @Enumerated(EnumType.STRING)
    QuestionType section; // VOCABULARY, GRAMMAR, LISTENING
}
