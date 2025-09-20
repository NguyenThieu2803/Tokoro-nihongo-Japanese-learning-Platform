package com.jlp_backend.dto.response;

import com.jlp_backend.dto.AnswerDto;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class QuestionResponse {
    String questionId;
    String content;
    String audio;
    String image;
    String typeOfQuestion;
    String level;
    List<AnswerDto> answers;
}
