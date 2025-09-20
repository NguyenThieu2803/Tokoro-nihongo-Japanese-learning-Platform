package com.jlp_backend.dto.response;

import com.jlp_backend.entity.SampleSchedule;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@AllArgsConstructor
public class CourseResponse {
    String courseId;
    String title;
    String description;
    String benefits;
    String introUrl;
    Integer price;
    Integer durationWeeks;
    List<SampleSchedule> schedules;
}
