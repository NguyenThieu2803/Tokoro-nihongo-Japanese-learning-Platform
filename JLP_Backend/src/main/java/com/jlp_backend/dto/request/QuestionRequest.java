package com.jlp_backend.dto.request;

import com.jlp_backend.dto.QuestionDto;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class QuestionRequest {
    String typeOfQuestion;
    String level;
    List<QuestionDto> questions;
}
