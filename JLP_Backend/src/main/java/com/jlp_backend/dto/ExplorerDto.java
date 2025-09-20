package com.jlp_backend.dto;

import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ExplorerDto {
    List<Japanese> japanese;
    List<Sense> senses;
    String slug;

    @Data
    @FieldDefaults(level = lombok.AccessLevel.PRIVATE)
    public static class Japanese {
        String word;
        String reading;
    }

    @Data
    @FieldDefaults(level = lombok.AccessLevel.PRIVATE)
    public static class Sense {
        List<String> englishDefinitions;
        List<String> sentences;
    }
}
