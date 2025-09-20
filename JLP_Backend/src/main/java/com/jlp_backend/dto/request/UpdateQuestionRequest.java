package com.jlp_backend.dto.request;

import com.jlp_backend.dto.AnswerDto;
import lombok.Data;
import lombok.experimental.FieldDefaults;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class UpdateQuestionRequest {
    String questionId;
    String content;
    String typeOfQuestion;
    String level;
    MultipartFile audio;
    MultipartFile image;
    String audioUrl;
    String imageUrl;
    List<AnswerDto> answers;
}

