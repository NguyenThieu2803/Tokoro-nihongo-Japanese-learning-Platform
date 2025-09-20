package com.jlp_backend.dto.request;

import com.jlp_backend.dto.SubmissionDetailDto;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class SubmissionRequest {
     String examId;
     int remainTime;
     String submissionId;
     List<SubmissionDetailDto> answers;
     int spentTime;
}