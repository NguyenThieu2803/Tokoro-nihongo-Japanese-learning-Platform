package com.jlp_backend.dto.request;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
public class WordRequest {
    String wordName;
    String wordMeaning;
    String wordNote;
    String wordType;
}
