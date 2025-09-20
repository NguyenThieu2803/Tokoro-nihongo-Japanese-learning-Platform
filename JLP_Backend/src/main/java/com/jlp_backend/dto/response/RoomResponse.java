package com.jlp_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class RoomResponse {
    String roomId;
    String learnerId;
    String teacherId;
    String courseId;
    String learnerEmail;
    String teacherEmail;
    String learnerName;
    String teacherName;
    String courseTitle;
    LocalDate startDate;
    LocalDate endDate;
}

