package com.jlp_backend.dto.response;

import com.jlp_backend.dto.AnswerDto;
import com.jlp_backend.enums.examEnums.QuestionType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class QuestionExamResponse {
    String questionId;
    String content;
    QuestionType type;
    String imageUrl;
    String audioUrl;
    int orderIndex;
    List<AnswerDto> answers;
}
