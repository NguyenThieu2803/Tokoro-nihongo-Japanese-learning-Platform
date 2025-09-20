package com.jlp_backend.dto.response;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TopTeacherResponse {
    String teacherId;
    String fullName;
    String avatar;
    long totalCourses;
    long totalLearner;
    double rating;
    long revenue;
}
