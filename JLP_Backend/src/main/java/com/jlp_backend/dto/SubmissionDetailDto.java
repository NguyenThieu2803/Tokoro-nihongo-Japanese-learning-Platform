package com.jlp_backend.dto;

import lombok.AccessLevel;
import lombok.Data;
import lombok.experimental.FieldDefaults;

@Data
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SubmissionDetailDto {
    String submissionDetailId;
    String submissionId;
    String questionId;
    String selectedAnswerId;
    boolean isCorrect;
    int orderIndex;
}
