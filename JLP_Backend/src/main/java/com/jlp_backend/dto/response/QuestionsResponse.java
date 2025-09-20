package com.jlp_backend.dto.response;

import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.Date;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class QuestionsResponse {
    String questionId;
    String content;
    String audio;
    String image;
    String typeOfQuestion;
    String level;
    Date createdAt;
    int numberOfAnswer;
}
