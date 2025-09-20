package com.jlp_backend.dto.response;

import com.jlp_backend.enums.examEnums.ExamStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.util.Date;

@Data
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ExamsResponse {
    String examId;
    String title;
    String teacherName;
    String typeOfExam;
    String typeOfQuestion;
    String level;
    Date createdAt;
    int timeLimit;
    int numberOfQuestion;
    ExamStatus status;
}