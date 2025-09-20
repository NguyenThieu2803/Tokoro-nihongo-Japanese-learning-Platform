package com.jlp_backend.dto;

import lombok.Data;
import lombok.experimental.FieldDefaults;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class QuestionDto {
    String questionId;
    String content;
    MultipartFile audio;
    MultipartFile image;
    List<AnswerDto> answers;
}
