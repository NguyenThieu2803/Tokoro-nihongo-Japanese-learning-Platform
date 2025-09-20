package com.jlp_backend.dto.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
public class SubmissionsResponse {
    String submissionId;
    Date submittedAt;
    String examTitle;
    float score;
    int timeSpent;
}
