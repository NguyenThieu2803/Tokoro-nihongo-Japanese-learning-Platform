package com.jlp_backend.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@AllArgsConstructor
@NoArgsConstructor
@Data
public class CourseResponseHistory {
    String userId;
    String userName;
    String courseId;
    String title;
    String description;
    Integer price;
    LocalDateTime createdAt;
}
