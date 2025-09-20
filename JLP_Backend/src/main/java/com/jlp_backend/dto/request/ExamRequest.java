package com.jlp_backend.dto.request;

import com.jlp_backend.enums.examEnums.ExamType;
import com.jlp_backend.enums.examEnums.QuestionType;
import lombok.Data;
import lombok.experimental.FieldDefaults;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ExamRequest {
    String title;
    ExamType type;
    String levelName;
    int timeLimit;
    int totalQuestions;

    // For Quiz
    QuestionType questionType;

    // For Test
    int vocabCount;
    int grammarCount;
    int listeningCount;
}
