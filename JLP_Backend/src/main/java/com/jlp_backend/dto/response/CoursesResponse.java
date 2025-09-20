package com.jlp_backend.dto.response;

import lombok.AccessLevel;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;

@Data
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CoursesResponse {
    String courseId;
    String title;
    String benefits;
    String introUrl;
    Double price;
    Integer durationWeeks;
    LocalDate startDate;
    LocalDate endDate;
}
