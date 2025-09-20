package com.jlp_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ExamResponse {
    String examId;
    String title;
    String teacherName;
    String type;
    String level;
    int totalQuestions;
    int timeLimit;
    List<QuestionExamResponse> questions;
}
