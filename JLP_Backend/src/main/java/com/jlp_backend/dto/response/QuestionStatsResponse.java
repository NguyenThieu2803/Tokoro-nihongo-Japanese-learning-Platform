package com.jlp_backend.dto.response;

import com.jlp_backend.dto.StatsDto;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
@AllArgsConstructor
@NoArgsConstructor
public class QuestionStatsResponse {
    List<StatsDto> vocabulary;
    List<StatsDto> grammar;
    List<StatsDto> listening;
}

