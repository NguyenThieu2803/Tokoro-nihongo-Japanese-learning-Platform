package com.jlp_backend.dto.request;

import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class LearnerExamRequest {
    String examId;
    LocalDateTime startDate;
    LocalDateTime endDate;
    int submittedCount;
    boolean allowViewDetail;
}
