package com.jlp_backend.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
@NoArgsConstructor
@AllArgsConstructor
public class CourseRequest {
    String courseId;
    String title;
    String description;
    String benefits;
    Integer price;
    Integer durationWeeks;
    MultipartFile imageFile;
    String introUrl;
    List<SampleScheduleRequest> schedules;
}
