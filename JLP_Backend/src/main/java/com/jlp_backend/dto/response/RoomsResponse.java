package com.jlp_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoomsResponse {
    String roomId;
    String learnerId;
    String courseTitle;
    String learnerName;
    LocalDate startDate;
    LocalDate endDate;
}
