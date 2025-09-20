package com.jlp_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LearnerRoomsResponse {
    String roomId;
    String teacherId;
    String courseTitle;
    String teacherName;
    LocalDate startDate;
    LocalDate endDate;
}
