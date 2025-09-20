package com.jlp_backend.service;

import com.jlp_backend.dto.AnswerDto;
import com.jlp_backend.dto.SubmissionDetailDto;
import com.jlp_backend.dto.request.SubmissionRequest;
import com.jlp_backend.dto.response.LearnerExamResponse;
import com.jlp_backend.dto.response.QuestionDTOResponse;
import com.jlp_backend.dto.response.SubmissionResultResponse;
import com.jlp_backend.dto.response.SubmissionsResponse;
import com.jlp_backend.entity.Learner;
import com.jlp_backend.entity.Room;
import com.jlp_backend.entity.exam.*;
import com.jlp_backend.enums.examEnums.ExamStatus;
import com.jlp_backend.enums.examEnums.SubmissionStatus;
import com.jlp_backend.exception.ExamSubmissionException;
import com.jlp_backend.exception.ResourceNotFoundException;
import com.jlp_backend.repository.*;
import com.jlp_backend.service.interfaces.LearnerExamService;
import jakarta.persistence.OptimisticLockException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.hibernate.StaleObjectStateException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;


@RequiredArgsConstructor
@Service
public class LearnerExamServiceImpl implements LearnerExamService {
    private static final Logger logger = LoggerFactory.getLogger(LearnerExamServiceImpl.class);

    private final ExamRepository examRepository;
    private final LearnerRepository learnerRepository;
    private final SubmissionRepository submissionRepository;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final LearnerExamRepository learnerExamRepository;
    private final RoomRepository roomRepository;


    public static final String LEARN_WARMING = "Learner not found with ID: ";


    @Override
    public List<LearnerExamResponse> getAvailableExams(String learnerId) {
        Learner learner = learnerRepository.findByUser_UserId(learnerId).orElseThrow(() -> new IllegalArgumentException(LEARN_WARMING + learnerId));

        List<LearnerExam> learnerExams = learnerExamRepository.findByLearner(learner);
        return learnerExams.stream().map(learnerExam -> {
            Exam exam = learnerExam.getExam();
            return LearnerExamResponse.builder()
                    .examId(exam.getExamId())
                    .title(exam.getTitle())
                    .type(exam.getType().toString())
                    .levelName(exam.getLevel() != null ? exam.getLevel().getLevelName() : null)
                    .totalQuestions(exam.getTotalQuestions())
                    .timeLimit(exam.getTimeLimit())
                    .createdAt(exam.getCreatedAt())
                    .teacherName(exam.getTeacher().getUser().getFirstName() + " " + exam.getTeacher().getUser().getLastName())
                    .examStatus(learnerExam.getExamStatus())
                    .startedAt(learnerExam.getStartedAt())
                    .endedAt(learnerExam.getEndedAt())
                    .completed(learnerExam.getExamStatus() == ExamStatus.COMPLETED)
                    .build();
        }).toList();
    }

    @Override
    public List<LearnerExamResponse> getRoomExams(String learnerId, String roomId) {
        Learner learner = learnerRepository.findByUser_UserId(learnerId).orElseThrow(() -> new IllegalArgumentException(LEARN_WARMING + learnerId));
        Room room = roomRepository.findById(roomId).orElseThrow(() -> new ResourceNotFoundException(roomId));
        List<LearnerExam> roomLearnerExams = learnerExamRepository.findByLearnerAndRoom(learner, room);

        return roomLearnerExams.stream().map(learnerExam -> {
            Exam exam = learnerExam.getExam();
            return LearnerExamResponse.builder()
                    .examId(exam.getExamId())
                    .title(exam.getTitle())
                    .type(exam.getType().toString())
                    .levelName(exam.getLevel() != null ? exam.getLevel().getLevelName() : null)
                    .totalQuestions(exam.getTotalQuestions())
                    .timeLimit(exam.getTimeLimit())
                    .createdAt(exam.getCreatedAt())
                    .teacherName(exam.getTeacher().getUser().getFirstName() + " " + exam.getTeacher().getUser().getLastName())
                    .examStatus(learnerExam.getExamStatus())
                    .startedAt(learnerExam.getStartedAt())
                    .endedAt(learnerExam.getEndedAt())
                    .completed(learnerExam.getExamStatus() == ExamStatus.COMPLETED)
                    .build();
        }).toList();
    }

    @Override
    public LearnerExamResponse getExamDetails(String examId, String learnerId) {
        // Validate learner exists
        Learner learner = learnerRepository.findByUser_UserId(learnerId)
                .orElseThrow(() -> new ResourceNotFoundException(LEARN_WARMING + learnerId));

        // Find the exam
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found with ID: " + examId));

        Optional<LearnerExam> learnerExam = learnerExamRepository.findByLearnerAndExam(learner, exam);
        // Get questions from the exam with their answers
        List<QuestionDTOResponse> questionDtos = learnerExam.get().getExam().getQuestionExams().stream()
                .sorted((q1, q2) -> Integer.compare(q1.getOrderIndex(), q2.getOrderIndex()))
                .map(questionExam -> {
                    Question question = questionExam.getQuestion();
                    logger.info("Question ID: {}", question.getQuestionId());
                    logger.info("Question Text: {}", question.getQuestionText());
                    logger.info("Image URL: {}", question.getImageUrl());
                    logger.info("Audio URL: {}", question.getAudioUrl());
                    // Map answers but don't indicate which one is correct
                    List<AnswerDto> answerDtoList = question.getAnswers().stream()
                            .map(answer -> {
                                AnswerDto answerDto = new AnswerDto();
                                answerDto.setAnswerId(answer.getAnswerId());
                                answerDto.setText(answer.getContent()); // Note: using setText instead of content
                                answerDto.setCorrect(false); // Hide correct answer for learner
                                return answerDto;
                            })
                            .toList();

                    QuestionDTOResponse questionDto = new QuestionDTOResponse();
                    questionDto.setQuestionId(question.getQuestionId());
                    questionDto.setContent(question.getQuestionText()); // Note: using content instead of questionText
                    questionDto.setAudioUrl(question.getAudioUrl()); // Note: audio instead of audioUrl
                    questionDto.setImageUrl(question.getImageUrl()); // Note: image instead of imageUrl
                    questionDto.setAnswers(answerDtoList);
                    return questionDto;
                })
                .toList();


        Optional<Submission> submissionOptional = submissionRepository.findByExamAndLearner(exam, learner);

        SubmissionStatus submissionStatus = SubmissionStatus.FAILED;
        String submissionId = null;

        if (submissionOptional.isPresent()) {
            Submission submission = submissionOptional.get();
            submissionStatus = submission.getStatus();
            submissionId = submission.getSubmissionId();
        }

        return LearnerExamResponse.builder()
                .examId(exam.getExamId())
                .title(exam.getTitle())
                .type(exam.getType().toString())
                .levelName(exam.getLevel() != null ? exam.getLevel().getLevelName() : null)
                .totalQuestions(exam.getTotalQuestions())
                .timeLimit(exam.getTimeLimit())
                .createdAt(exam.getCreatedAt())
                .endedAt(learnerExam.get().getEndedAt())
                .examStatus(learnerExam.get().getExamStatus())
                .startedAt(learnerExam.get().getStartedAt())
                .teacherName(exam.getTeacher().getUser().getFirstName() + " " + exam.getTeacher().getUser().getLastName())
                .completed(learnerExam.get().getExamStatus() == ExamStatus.COMPLETED)
                .submissionId(submissionId)
                .submissionStatus(submissionStatus)
                .questions(questionDtos)
                .build();
    }

    //submit Service
    @Override
    public SubmissionResultResponse submitExam(SubmissionRequest submissionRequest, String learnerId) {
        try {
            // Validate input
            validateSubmissionInput(submissionRequest, learnerId);

            // Fetch learner and exam with proper error handling
            Learner learner = learnerRepository.findByUser_UserId(learnerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Learner not found with ID: " + learnerId));
            Exam exam = examRepository.findById(submissionRequest.getExamId())
                    .orElseThrow(() -> new ResourceNotFoundException("Exam not found with ID: " + submissionRequest.getExamId()));

            // Check if learner is allowed to submit
            validateLearnerEligibility(learner, exam);

            // Check for existing draft submission
            Submission submission;
            if (submissionRequest.getSubmissionId() != null) {
                // Find existing submission by ID
                submission = submissionRepository.findById(submissionRequest.getSubmissionId())
                        .orElseThrow(() -> new ResourceNotFoundException("Submission not found with ID: " + submissionRequest.getSubmissionId()));

                // Verify this submission belongs to the correct learner and exam
                if (!submission.getLearner().equals(learner) || !submission.getExam().equals(exam)) {
                    throw new IllegalArgumentException("Submission does not match the provided learner and exam");
                }
            } else {
                // Check if there's an existing draft submission for this exam and learner
                Optional<Submission> existingDraft = submissionRepository.findByExamAndLearnerAndStatus(
                        exam, learner, SubmissionStatus.DRAFT);

                submission = existingDraft.orElseGet(() -> initializeSubmission(learner, exam));
            }

            // Clear existing submission details if any
            submission.getSubmissionDetails().clear();


            // Get valid question IDs for the exam
            Set<String> validQuestionIds = exam.getQuestionExams().stream()
                    .map(qe -> qe.getQuestion().getQuestionId())
                    .collect(Collectors.toSet());

            // Process answers and calculate score
            int correctAnswers = processSubmissionAnswers(
                    submissionRequest.getAnswers(),
                    validQuestionIds,
                    submission,
                    submission.getSubmissionDetails()
            );

            // Calculate and set submission results
            calculateSubmissionResults(submission, correctAnswers, exam.getTotalQuestions());

            // Update submission status to COMPLETED
            submission.setStatus(SubmissionStatus.COMPLETED);
            submission.setSubmissionDetails(submission.getSubmissionDetails());
            submission.setSpentTime(submissionRequest.getSpentTime());

//            submission.set
            // Save the updated submission
            Submission savedSubmission = submissionRepository.save(submission);

            // Update learner-exam status
            updateLearnerExamStatus(learner, exam);

            return createSubmissionResponse(savedSubmission);

        } catch (ResourceNotFoundException | IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new ExamSubmissionException("Error processing exam submission: " + e.getMessage());
        }
    }

    @Override
    public SubmissionResultResponse startSubmission(String learnerId, String examId) {
        try {
            // Validate learner and exam exist
            Learner learner = learnerRepository.findByUser_UserId(learnerId)
                    .orElseThrow(() -> new ResourceNotFoundException(LEARN_WARMING + learnerId));

            Exam exam = examRepository.findById(examId)
                    .orElseThrow(() -> new ResourceNotFoundException("Exam not found with ID: " + examId));

            // Update learner exam status to IN_PROGRESS
            LearnerExam learnerExam = learnerExamRepository.findByLearnerAndExam(learner, exam)
                    .orElseThrow(() -> new ExamSubmissionException("No exam session found for learner"));
            if (learnerExam.getSubmittedCount() <= learnerExam.getSubmissionCount()) {
                throw new ExamSubmissionException("This exam has exceeded the allowed number of times.");
            }
            // Check if there's already an in-progress submission
            Optional<Submission> existingDraft = submissionRepository.findByExamAndLearnerAndStatus(
                    exam, learner, SubmissionStatus.DRAFT);

            if (existingDraft.isPresent()) {
                // Return the existing draft
                return createSubmissionResponse(existingDraft.get());
            }


            if (learnerExam.getExamStatus() == ExamStatus.COMPLETED) {
                throw new ExamSubmissionException("This exam has already been completed");
            }

            learnerExam.setExamStatus(ExamStatus.IN_PROGRESS);
            learnerExamRepository.save(learnerExam);

            // Create a new draft submission
            Submission draftSubmission = Submission.builder()
                    .learner(learner)
                    .exam(exam)
                    .totalQuestions(exam.getTotalQuestions())
                    .status(SubmissionStatus.DRAFT)
                    .createdAt(new Date())
                    .submissionDetails(new ArrayList<>())
                    .build();

            // Save the draft
            Submission savedDraft = submissionRepository.save(draftSubmission);

            return createSubmissionResponse(savedDraft);
        } catch (ResourceNotFoundException | IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new ExamSubmissionException("Error starting exam: " + e.getMessage());
        }
    }

    @Override
    public SubmissionResultResponse resumeSubmission(String learnerId, String submissionId) {
        try {
            // Validate learner exists
            Learner learner = learnerRepository.findByUser_UserId(learnerId)
                    .orElseThrow(() -> new ResourceNotFoundException(LEARN_WARMING + learnerId));

            // Find the draft submission
            Submission draftSubmission = submissionRepository.findById(submissionId)
                    .orElseThrow(() -> new ResourceNotFoundException("Submission not found with ID: " + submissionId));

            // Validate it belongs to the learner and is in DRAFT status
            if (!draftSubmission.getLearner().equals(learner)) {
                throw new IllegalArgumentException("Submission does not belong to this learner");
            }

            if (draftSubmission.getStatus() != SubmissionStatus.DRAFT) {
                throw new ExamSubmissionException("This submission is not in draft state and cannot be resumed");
            }

            // Check if learner exam is still valid
            LearnerExam learnerExam = learnerExamRepository.findByLearnerAndExam(
                            learner, draftSubmission.getExam())
                    .orElseThrow(() -> new ExamSubmissionException("No valid exam session found"));

            if (learnerExam.getExamStatus() != ExamStatus.IN_PROGRESS) {
                learnerExam.setExamStatus(ExamStatus.IN_PROGRESS);
                learnerExamRepository.save(learnerExam);
            }

            return createSubmissionResponse(draftSubmission);
        } catch (ResourceNotFoundException e) {
            throw e;
        } catch (Exception e) {
            throw new ExamSubmissionException("Error resuming submission: " + e.getMessage());
        }
    }

    @Override
    @Transactional
    public SubmissionResultResponse saveProgress(SubmissionRequest submissionRequest, String learnerId) {
        int maxRetries = 3;
        for (int attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                Learner learner = learnerRepository.findByUser_UserId(learnerId)
                        .orElseThrow(() -> new ResourceNotFoundException(LEARN_WARMING + learnerId));

                Exam exam = examRepository.findById(submissionRequest.getExamId())
                        .orElseThrow(() -> new ResourceNotFoundException("Exam not found with ID: " + submissionRequest.getExamId()));

                Submission submission;
                if (submissionRequest.getSubmissionId() != null) {
                    submission = submissionRepository.findById(submissionRequest.getSubmissionId())
                            .orElseThrow(() -> new ResourceNotFoundException("Draft submission not found"));

                    if (!submission.getLearner().equals(learner) || submission.getStatus() != SubmissionStatus.DRAFT) {
                        throw new IllegalArgumentException("Invalid draft submission");
                    }
                    submission.getSubmissionDetails().clear();
                } else {
                    submission = initializeSubmission(learner, exam);
                    submission.setStatus(SubmissionStatus.DRAFT);
                }

                Set<String> validQuestionIds = exam.getQuestionExams().stream()
                        .map(qe -> qe.getQuestion().getQuestionId())
                        .collect(Collectors.toSet());

                processSubmissionAnswers(submissionRequest.getAnswers(), validQuestionIds, submission, submission.getSubmissionDetails());
                submission.setRemainTime(submissionRequest.getRemainTime() * 60);
                Submission savedSubmission = submissionRepository.save(submission);

                return createSubmissionResponse(savedSubmission);
            } catch (OptimisticLockException | StaleObjectStateException e) {
                if (attempt == maxRetries) {
                    throw new ExamSubmissionException("Error saving progress after " + maxRetries + " attempts: " + e.getMessage());
                }
                // Ngủ một chút trước khi thử lại để tránh xung đột liên tục
                try {
                    Thread.sleep(100L * attempt); // 100ms, 200ms, 300ms
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                }
            } catch (Exception e) {
                throw new ExamSubmissionException("Error saving progress: " + e.getMessage());
            }
        }
        throw new ExamSubmissionException("Unexpected error after retries");
    }

    @Override
    public List<SubmissionsResponse> getAllSubmissionsByRoom(String roomId) {
        try {
            Room room = roomRepository.findById(roomId)
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + roomId));
            List<Submission> submissions = submissionRepository.findByLearnerAndStatus(room.getLearner(), SubmissionStatus.COMPLETED);

            if (submissions.isEmpty()) {
                throw new ResourceNotFoundException("No submissions found for room ID: " + roomId);
            }
            return submissions.stream().map(submission -> {
                SubmissionsResponse response = new SubmissionsResponse();
                response.setSubmissionId(submission.getSubmissionId());
                response.setExamTitle(submission.getExam().getTitle());
                response.setScore(submission.getScore());
                response.setSubmittedAt(submission.getCreatedAt());
                response.setTimeSpent(submission.getSpentTime());
                return response;
            }).toList();
        } catch (ResourceNotFoundException e) {
            throw e;
        } catch (Exception e) {
            throw new ExamSubmissionException("Error retrieving submissions: " + e.getMessage());
        }
    }

    @Override
    public SubmissionResultResponse getSubmissionById(String viewerId, String submissionId) {
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found with ID: " + submissionId));

        // Get the exam and learner from the submission
        Exam exam = submission.getExam();
        Learner learner = submission.getLearner();

        // Check if the viewer is the learner who took the exam
        boolean isLearnerViewer = learner.getUser().getUserId().equals(viewerId);

        // Check if the viewer is the teacher who created the exam
        boolean isTeacherViewer = exam.getTeacher().getUser().getUserId().equals(viewerId);

        // Only allow viewing if the viewer is either the learner or the teacher
        if (!isLearnerViewer && !isTeacherViewer) {
            throw new IllegalArgumentException("You do not have permission to view this submission.");
        }

        // If viewer is not the learner who took the exam, check if viewing details is allowed
        if (isLearnerViewer) {
            LearnerExam learnerExam = learnerExamRepository.findByLearnerAndExam(learner, exam)
                    .orElseThrow(() -> new ResourceNotFoundException("Learner Exam not found for this submission"));

            if (!learnerExam.isAllowViewDetail()) {
                throw new IllegalArgumentException("Viewing detailed results for this exam is not allowed.");
            }
        }

        return createSubmissionResponse(submission);
    }

    @Override
    public List<SubmissionResultResponse> getSubmissionHistory(String learnerId) {
        try {
            Learner learner = learnerRepository.findByUser_UserId(learnerId)
                    .orElseThrow(() -> new ResourceNotFoundException(LEARN_WARMING + learnerId));

            return learner.getSubmissions().stream().map(this::createSubmissionResponse).toList();
        } catch (ResourceNotFoundException e) {
            throw e;
        } catch (Exception e) {
            throw new ExamSubmissionException("Error retrieving submission history: " + e.getMessage());
        }
    }


    @Override
    public SubmissionResultResponse getSubmissionDetails(String submissionId, String learnerId) {
        try {
            Learner learner = learnerRepository.findByUser_UserId(learnerId)
                    .orElseThrow(() -> new ResourceNotFoundException(LEARN_WARMING + learnerId));
            Submission submission = submissionRepository.findById(submissionId)
                    .orElseThrow(() -> new ResourceNotFoundException("Submission not found with ID: " + submissionId));
            if (!submission.getLearner().equals(learner)) {
                throw new IllegalArgumentException("Submission not found with ID: " + submissionId);
            }
            return createSubmissionResponse(submission);
        } catch (ResourceNotFoundException e) {
            throw e;
        } catch (Exception e) {
            throw new ExamSubmissionException("Error retrieving submission history: " + e.getMessage());
        }
    }

    @Override
    public SubmissionResultResponse getSubmissionByExamAndLearner(String examId, String learnerId) {
        try {
            Learner learner = learnerRepository.findByUser_UserId(learnerId)
                    .orElseThrow(() -> new ResourceNotFoundException(LEARN_WARMING + learnerId));

            Exam exam = examRepository.findById(examId)
                    .orElseThrow(() -> new ResourceNotFoundException("Exam not found with ID: " + examId));

            LearnerExam learnerExam = learnerExamRepository.findByLearnerAndExam(learner, exam).orElseThrow(() -> new ResourceNotFoundException("Learner Exam not found with ID: " + examId));

            if (!learnerExam.isAllowViewDetail()) {
                throw new IllegalArgumentException("You do not have access to view the result of this exam.");
            }
            Submission submission = submissionRepository.findByExamAndLearner(exam, learner)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "No submission found for exam ID: " + examId + " and learner ID: " + learnerId));

            return createSubmissionResponse(submission);
        } catch (ResourceNotFoundException e) {
            throw e;
        } catch (Exception e) {
            throw new ExamSubmissionException("Error retrieving submission: " + e.getMessage());
        }
    }


    // Helper method to create SubmissionResultResponse object
//    private SubmissionResultResponse createSubmissionResponse(Submission submission) {
//        List<QuestionDTOResponse> questionResults = submission.getSubmissionDetails().stream()
//                .map(detail -> {
//                    QuestionDTOResponse questionDto = new QuestionDTOResponse();
//                    questionDto.setQuestionId(detail.getQuestion().getQuestionId());
//                    questionDto.setContent(detail.getQuestion().getQuestionText());
//                    questionDto.setImageUrl(detail.getQuestion().getImageUrl());
//                    questionDto.setAudioUrl(detail.getQuestion().getAudioUrl());
//
//                    List<AnswerDto> answerDtos = new ArrayList<>();
//
//                    // Add the user's selected answer
//                    if (detail.getSelectedAnswer() != null) {
//                        AnswerDto selectedAnswerDto = new AnswerDto();
//                        selectedAnswerDto.setAnswerId(detail.getSelectedAnswer().getAnswerId());
//                        selectedAnswerDto.setText(detail.getSelectedAnswer().getContent());
//                        selectedAnswerDto.setCorrect(detail.isCorrect());
//                        answerDtos.add(selectedAnswerDto);
//
//                        // If user selection was wrong, also add correct answer
//                        if (!detail.isCorrect()) {
//                            detail.getQuestion().getAnswers().stream()
//                                    .filter(Answer::isCorrect)
//                                    .findFirst()
//                                    .ifPresent(correctAnswer -> {
//                                        AnswerDto correctAnswerDto = new AnswerDto();
//                                        correctAnswerDto.setAnswerId(correctAnswer.getAnswerId());
//                                        correctAnswerDto.setText(correctAnswer.getContent());
//                                        correctAnswerDto.setCorrect(true);
//                                        answerDtos.add(correctAnswerDto);
//                                    });
//                        }
//                    } else {
//                        // No answer selected, show correct answer
//                        detail.getQuestion().getAnswers().stream()
//                                .filter(Answer::isCorrect)
//                                .findFirst()
//                                .ifPresent(correctAnswer -> {
//                                    AnswerDto correctAnswerDto = new AnswerDto();
//                                    correctAnswerDto.setAnswerId(correctAnswer.getAnswerId());
//                                    correctAnswerDto.setText(correctAnswer.getContent());
//                                    correctAnswerDto.setCorrect(true);
//                                    answerDtos.add(correctAnswerDto);
//                                });
//                    }
//
//                    questionDto.setAnswers(answerDtos);
//                    return questionDto;
//                })
//                .toList();
//
//        return SubmissionResultResponse.builder()
//                .submissionId(submission.getSubmissionId())
//                .examId(submission.getExam().getExamId())
//                .examTitle(submission.getExam().getTitle())
//                .score(submission.getScore())
//                .totalCorrectAnswers(submission.getTotalCorrectAnswers())
//                .remainTime(submission.getRemainTime())
//                .totalQuestions(submission.getTotalQuestions())
//                .isPassed(submission.isPassed())
//                .submittedAt(submission.getCreatedAt())
//                .spentTime(submission.getSpentTime())
//                .questionResults(questionResults)
//                .build();
//    }
    private SubmissionResultResponse createSubmissionResponse(Submission submission) {
        List<QuestionDTOResponse> questionResults = submission.getSubmissionDetails().stream()
                .map(detail -> {
                    QuestionDTOResponse questionDto = new QuestionDTOResponse();
                    questionDto.setQuestionId(detail.getQuestion().getQuestionId());
                    questionDto.setContent(detail.getQuestionSnapshot()); // ⚡ Dùng snapshot thay vì question entity
                    questionDto.setImageUrl(detail.getQuestion().getImageUrl()); // Nếu muốn lấy snapshot image thì thêm field riêng
                    questionDto.setAudioUrl(detail.getQuestion().getAudioUrl());

                    List<AnswerDto> answerDtos = new ArrayList<>();

                    // Add the user's selected answer
                    if (detail.getAnswerSnapshot() != null) {  // ⚡ Dùng snapshot của answer đã chọn
                        AnswerDto selectedAnswerDto = new AnswerDto();
                        selectedAnswerDto.setAnswerId(detail.getSelectedAnswer() != null ? detail.getSelectedAnswer().getAnswerId() : null);
                        selectedAnswerDto.setText(detail.getAnswerSnapshot());
                        selectedAnswerDto.setCorrect(detail.isCorrect());
                        answerDtos.add(selectedAnswerDto);

                        // Nếu user chọn sai => thêm luôn đáp án đúng
                        if (!detail.isCorrect() && detail.getTrueAnswerSnapshot() != null) {
                            AnswerDto correctAnswerDto = new AnswerDto();
                            correctAnswerDto.setAnswerId(null); // Không cần ID của đáp án đúng nữa
                            correctAnswerDto.setText(detail.getTrueAnswerSnapshot());
                            correctAnswerDto.setCorrect(true);
                            answerDtos.add(correctAnswerDto);
                        }
                    } else {
                        // User không chọn => chỉ show đáp án đúng
                        if (detail.getTrueAnswerSnapshot() != null) {
                            AnswerDto correctAnswerDto = new AnswerDto();
                            correctAnswerDto.setAnswerId(null);
                            correctAnswerDto.setText(detail.getTrueAnswerSnapshot());
                            correctAnswerDto.setCorrect(true);
                            answerDtos.add(correctAnswerDto);
                        }
                    }

                    questionDto.setAnswers(answerDtos);
                    return questionDto;
                })
                .toList();

        return SubmissionResultResponse.builder()
                .submissionId(submission.getSubmissionId())
                .examId(submission.getExam().getExamId())
                .examTitle(submission.getExam().getTitle())
                .score(submission.getScore())
                .totalCorrectAnswers(submission.getTotalCorrectAnswers())
                .remainTime(submission.getRemainTime())
                .totalQuestions(submission.getTotalQuestions())
                .isPassed(submission.isPassed())
                .submittedAt(submission.getCreatedAt())
                .spentTime(submission.getSpentTime())
                .questionResults(questionResults)
                .build();
    }


    // Helper methods
    private void validateSubmissionInput(SubmissionRequest request, String learnerId) {
        if (request == null || learnerId == null || request.getExamId() == null) {
            throw new ExamSubmissionException("Submission request, learner ID, and exam ID cannot be null");
        }
        if (request.getAnswers() == null || request.getAnswers().isEmpty()) {
            throw new ExamSubmissionException("Submission must contain at least one answer");
        }
    }

    private void validateLearnerEligibility(Learner learner, Exam exam) {
        LearnerExam learnerExam = learnerExamRepository.findByLearnerAndExam(learner, exam)
                .orElseThrow(() -> new ExamSubmissionException("No active exam session found for learner"));

        if (learnerExam.getExamStatus() != ExamStatus.IN_PROGRESS) {
            throw new ExamSubmissionException("Exam is not in progress for this learner");
        }
        learnerExam.setSubmissionCount(learnerExam.getSubmissionCount() + 1);
    }

    private Submission initializeSubmission(Learner learner, Exam exam) {
        return Submission.builder()
                .learner(learner)
                .exam(exam)
                .totalQuestions(exam.getTotalQuestions())
                .status(SubmissionStatus.COMPLETED)
                .createdAt(new Date())
                .build();
    }

    private int processSubmissionAnswers(
            List<SubmissionDetailDto> answers,
            Set<String> validQuestionIds,
            Submission submission,
            List<SubmissionDetail> submissionDetails
    ) {
        int correctAnswers = 0;
        Map<String, SubmissionDetail> detailMap = new HashMap<>(); // Map để tránh trùng lặp theo questionId

        for (SubmissionDetailDto answer : answers) {
            // Validate question ID
            if (!validQuestionIds.contains(answer.getQuestionId())) {
                throw new IllegalArgumentException(
                        "Question ID " + answer.getQuestionId() + " is not part of exam " + submission.getExam().getExamId()
                );
            }

            // Fetch question
            Question question = questionRepository.findById(answer.getQuestionId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Question not found with ID: " + answer.getQuestionId()
                    ));

            // Process selected answer
            Answer selectedAnswer = null;
            boolean isCorrect = false;

            if (StringUtils.hasText(answer.getSelectedAnswerId())) {
                selectedAnswer = answerRepository.findById(answer.getSelectedAnswerId())
                        .orElseThrow(() -> new IllegalArgumentException(
                                "Answer not found with ID: " + answer.getSelectedAnswerId()
                        ));
                isCorrect = selectedAnswer.isCorrect();
                if (isCorrect) {
                    correctAnswers++;
                }
            }

            // Create SubmissionDetail
            // Tạo questionSnapshot
            String questionSnapshot = question.getQuestionText();

            // Tạo answerSnapshot (nếu có chọn)
            String answerSnapshot = selectedAnswer != null ? selectedAnswer.getContent() : null;

            // Tạo trueAnswerSnapshot
            String trueAnswerSnapshot = question.getAnswers().stream()
                    .filter(Answer::isCorrect)
                    .findFirst()
                    .map(Answer::getContent)
                    .orElse(null);

            // Cuối cùng tạo detail
            SubmissionDetail detail = SubmissionDetail.builder()
                    .submission(submission)
                    .question(question)
                    .selectedAnswer(selectedAnswer)
                    .isCorrect(isCorrect)
                    .questionSnapshot(questionSnapshot)
                    .answerSnapshot(answerSnapshot)
                    .trueAnswerSnapshot(trueAnswerSnapshot)
                    .orderIndex(answer.getOrderIndex())
                    .build();


            // Override existing entry for the same questionId
            detailMap.put(answer.getQuestionId(), detail);
        }

        // Add all unique details to the list
        submissionDetails.clear();
        submissionDetails.addAll(detailMap.values());
        return correctAnswers;
    }

    private void calculateSubmissionResults(Submission submission, int correctAnswers, int totalQuestions) {
        int score = totalQuestions > 0 ? (correctAnswers * 100) / totalQuestions : 0;
        submission.setScore(score);
        submission.setPassed(score >= 60);
        submission.setTotalCorrectAnswers(correctAnswers);
    }

    private void updateLearnerExamStatus(Learner learner, Exam exam) {
        LearnerExam learnerExam = learnerExamRepository.findByLearnerAndExam(learner, exam)
                .orElse(null);
        if (learnerExam != null) {
            learnerExam.setExamStatus(ExamStatus.COMPLETED);
            learnerExam.setEndedAt(LocalDateTime.now());
            learnerExam.setSubmittedCount(learnerExam.getSubmissionCount() + 1);
            learnerExamRepository.save(learnerExam);
        }
    }


}
