package com.jlp_backend.dto.response;

import com.jlp_backend.entity.SampleSchedule;
import com.jlp_backend.enums.Expertise;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class TeacherDetailResponse {
     TeacherDetailDto teacher;
     List<CourseDto> courses;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @FieldDefaults(level = lombok.AccessLevel.PRIVATE)
    public static class TeacherDetailDto {
        String teacherId;
         String name;
         String email;
         Boolean gender;
         String phoneNumber;
         String experience;
         String avatarUrl;
         String country;
         String address;
         String description;
         String videoUrl;
         List<String> certificates;
         List<Expertise> expertises;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @FieldDefaults(level = lombok.AccessLevel.PRIVATE)
    public static class CourseDto {
         String courseId;
         String title;
         String description;
         double price;
         String benefits;
         String introUrl;
         int durationWeeks;
         double avgRating;
         int numberOfBookings;
         List<SampleSchedule> schedules;
         List<FeedbackResponse> feedbacks;
    }
}
