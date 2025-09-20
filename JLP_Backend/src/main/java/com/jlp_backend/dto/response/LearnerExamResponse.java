package com.jlp_backend.dto.response;

import com.jlp_backend.enums.examEnums.ExamStatus;
import com.jlp_backend.enums.examEnums.SubmissionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class LearnerExamResponse {
    String examId;
    String title;
    String type;
    String levelName;
    int totalQuestions;
    int timeLimit;
    Date createdAt;
    boolean completed;
    String submissionId;
    String teacherName;
    List<QuestionDTOResponse> questions;

    SubmissionStatus submissionStatus;
    ExamStatus examStatus;
    LocalDateTime startedAt;
    LocalDateTime endedAt;
    String learnerExamId;
}
