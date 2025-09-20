package com.jlp_backend.dto.response;

import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class DictionaryResponse {
    String keyword;
    String kanji;
    String reading;
    Boolean common;
    String jlptLevel;
    String wikipediaDefinition;
    List<String> meanings;
    List<String> partsOfSpeech;
    List<String> externalLinks;
}
