package com.jlp_backend.service.interfaces;

import com.jlp_backend.dto.request.SubmissionRequest;
import com.jlp_backend.dto.response.LearnerExamResponse;
import com.jlp_backend.dto.response.SubmissionResultResponse;
import com.jlp_backend.dto.response.SubmissionsResponse;

import java.util.List;

public interface LearnerExamService {
    List<LearnerExamResponse> getAvailableExams(String learnerId);
    LearnerExamResponse getExamDetails(String examId,String learnerId);
    List<LearnerExamResponse> getRoomExams(String learnerId,String roomId);
    SubmissionResultResponse submitExam(SubmissionRequest submissionRequest,String learnerId);
    List<SubmissionResultResponse> getSubmissionHistory(String learnerId);
    SubmissionResultResponse startSubmission(String learnerId,String examId);
    SubmissionResultResponse resumeSubmission(String learnerId, String submissionId);
    SubmissionResultResponse getSubmissionDetails(String submissionId,String learnerId);
    SubmissionResultResponse getSubmissionByExamAndLearner(String examId, String learnerId);
    SubmissionResultResponse saveProgress(SubmissionRequest submissionRequest, String learnerId);
    List<SubmissionsResponse> getAllSubmissionsByRoom(String roomId);
    SubmissionResultResponse getSubmissionById(String viewerId,String submissionId);
}
