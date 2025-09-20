package com.jlp_backend.dto.response;

import com.jlp_backend.dto.AnswerDto;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class QuestionDTOResponse {
        String questionId;
        String content;
        String audioUrl;
        String imageUrl;
        List<AnswerDto> answers;
}
