package com.jlp_backend.service;

import com.jlp_backend.dto.response.KeyMetricsResponse;
import com.jlp_backend.dto.response.OverallPerformanceResponse;
import com.jlp_backend.dto.response.StrengthsWeaknessesResponse;
import com.jlp_backend.entity.Room;
import com.jlp_backend.entity.exam.Submission;
import com.jlp_backend.entity.exam.SubmissionDetail;
import com.jlp_backend.repository.RoomRepository;
import com.jlp_backend.repository.SubmissionDetailRepository;
import com.jlp_backend.repository.SubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PerformanceService {

    private final SubmissionRepository submissionRepository;
    private final SubmissionDetailRepository submissionDetailRepository;
    private final RoomRepository roomRepository;

    // Get overall performance
    public OverallPerformanceResponse getOverallPerformance(String roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found"));
        double averageScore = submissionRepository
                .findByLearner(room.getLearner())
                .stream()
                .mapToInt(Submission::getScore)
                .average()
                .orElse(0.0);

        return new OverallPerformanceResponse(averageScore);
    }

    // Get key metrics
    public KeyMetricsResponse getKeyMetrics(String roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found"));
        List<Submission> submissions = submissionRepository.findByLearner(room.getLearner());

        int examsTaken = submissions.size();
        long passedExams = submissions.stream().filter(Submission::isPassed).count();
        double passRate = examsTaken > 0 ? ((double) passedExams / examsTaken) * 100 : 0;

        Submission lastExam = submissions.stream()
                .max((s1, s2) -> s1.getCreatedAt().compareTo(s2.getCreatedAt()))
                .orElse(null);

        String lastExamTitle = lastExam != null ? lastExam.getExam().getTitle() : "N/A";
        double improvement = calculateImprovement(submissions);

        return new KeyMetricsResponse(examsTaken, passRate, lastExamTitle, improvement);
    }

    private double calculateImprovement(List<Submission> submissions) {
        if (submissions.size() < 2) return 0;
        Submission latest = submissions.get(submissions.size() - 1);
        Submission previous = submissions.get(submissions.size() - 2);
        return ((double) (latest.getScore() - previous.getScore()) / previous.getScore()) * 100;
    }

    // Get strengths and weaknesses
    public StrengthsWeaknessesResponse getStrengthsAndWeaknesses(String roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found"));
        List<SubmissionDetail> details = submissionDetailRepository.findBySubmission_Learner(room.getLearner());

        var correctCounts = details.stream()
                .filter(SubmissionDetail::isCorrect)
                .collect(Collectors.groupingBy(
                        detail -> detail.getQuestion().getQuestionType(),
                        Collectors.counting()));

        var totalCounts = details.stream()
                .collect(Collectors.groupingBy(
                        detail -> detail.getQuestion().getQuestionType(),
                        Collectors.counting()));

        var strongestArea = correctCounts.entrySet().stream()
                .max(Comparator.comparingDouble(entry ->
                        (double) entry.getValue() / totalCounts.get(entry.getKey())))
                .map(Map.Entry::getKey)
                .orElse(null);

        var weakestArea = correctCounts.entrySet().stream()
                .min(Comparator.comparingDouble(entry ->
                        (double) entry.getValue() / totalCounts.get(entry.getKey())))
                .map(Map.Entry::getKey)
                .orElse(null);

        return new StrengthsWeaknessesResponse(
                strongestArea != null ? strongestArea.name() : "N/A",
                weakestArea != null ? weakestArea.name() : "N/A");
    }
}
