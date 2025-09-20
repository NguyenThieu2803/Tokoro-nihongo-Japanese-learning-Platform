package com.jlp_backend.dto.response;


import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.Date;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SubmissionResultResponse {
     String submissionId;
     String examId;
     String examTitle;
     int score;
     int totalCorrectAnswers;
     int totalQuestions;
     boolean isPassed;
     int remainTime;
     Date submittedAt;
     List<QuestionDTOResponse> questionResults;
     int spentTime;


}
