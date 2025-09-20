package com.jlp_backend.entity.exam;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;


@Entity
@Data
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
@NoArgsConstructor
@AllArgsConstructor
public class SubmissionDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String submissionDetailId;

    @ManyToOne
    @JoinColumn(name = "submission_id", nullable = false)
    Submission submission; // Lần làm bài

    @ManyToOne
    @JoinColumn(name = "question_id", nullable = false)
    Question question; // Câu hỏi được trả lời

    @ManyToOne
    @JoinColumn(name = "answer_id")
    Answer selectedAnswer; // Đáp án được chọn (nếu có)

    boolean isCorrect; // Trạng thái đúng/sai

    int orderIndex; // Vị trí câu hỏi trong bài thi

    // Snapshot của câu hỏi tại thời điểm làm bài
    String questionSnapshot; // JSON chứa thông tin câu hỏi
    String answerSnapshot; // JSON chứa thông tin đáp án được chọn
    String trueAnswerSnapshot; // JSON chứa thông tin đáp án đúng

}

