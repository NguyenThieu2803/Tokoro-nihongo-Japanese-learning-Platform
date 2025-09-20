package com.jlp_backend.dto.response;

import com.jlp_backend.dto.CourseDetailDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TeacherResponse {
        String teacherId;
        String teacherName;
        String country;
        String description;
        Double rating;
        String videoUrl;
        String avatarUrl;
        List<String> expertises;
        CourseDetailDto courseDetails;
    }