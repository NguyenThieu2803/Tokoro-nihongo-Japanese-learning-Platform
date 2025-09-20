package com.jlp_backend.service;

import com.jlp_backend.dto.AnswerDto;
import com.jlp_backend.dto.request.ExamRequest;
import com.jlp_backend.dto.request.LearnerExamRequest;
import com.jlp_backend.dto.response.ExamResponse;
import com.jlp_backend.dto.response.LearnerExamResponse;
import com.jlp_backend.dto.response.ExamsResponse;
import com.jlp_backend.dto.response.QuestionExamResponse;
import com.jlp_backend.entity.*;
import com.jlp_backend.entity.exam.*;
import com.jlp_backend.enums.examEnums.ExamStatus;
import com.jlp_backend.enums.examEnums.ExamType;
import com.jlp_backend.enums.examEnums.QuestionType;
import com.jlp_backend.enums.examEnums.SubmissionStatus;
import com.jlp_backend.event.ExamAssignedEvent;
import com.jlp_backend.exception.ResourceNotFoundException;
import com.jlp_backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@RequiredArgsConstructor
public class ExamService {


    @Autowired
    private ApplicationEventPublisher eventPublisher;

    private final Logger logger = LoggerFactory.getLogger(ExamService.class);
    private final TeacherRepository teacherRepository;
    private final LevelRepository levelRepository;
    private final QuestionRepository questionRepository;
    private final ExamRepository examRepository;
    private final QuestionExamRepository examQuestionRepository;
    private final QuestionExamRepository questionExamRepository;
    private final SubmissionRepository submissionRepository;
    private final LearnerExamRepository learnerExamRepository;
    private final LearnerRepository learnerRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;

    @Transactional
    public boolean generateExam(ExamRequest request, String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Teacher teacher = teacherRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        Level level = levelRepository.getLevelByLevelName(request.getLevelName())
                .orElseThrow(() -> new RuntimeException("Level not found"));

        Exam exam = buildExam(request, teacher, level);
        exam = examRepository.save(exam);

        // Handle generating questions for exam
        List<QuestionExam> examQuestions = request.getType() == ExamType.QUIZ
                ? generateQuiz(exam, request)
                : generateTest(exam, request);

        examQuestionRepository.saveAll(examQuestions);
        return true;
    }


    public ExamResponse getExamById(String examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found"));

        // Convert Exam to ExamResponse
        List<QuestionExamResponse> questionResponses = exam.getQuestionExams()
                .stream()
                .map(eq -> {
                    Question question = eq.getQuestion();
                    List<AnswerDto> answers = question.getAnswers()
                            .stream()
                            .map(answer -> new AnswerDto(
                                    answer.getAnswerId(),
                                    answer.getContent(),
                                    answer.isCorrect()
                            ))
                            .toList();

                    return new QuestionExamResponse(
                            question.getQuestionId(),
                            question.getQuestionText(),
                            question.getQuestionType(),
                            question.getAudioUrl(),
                            question.getImageUrl(),
                            eq.getOrderIndex(),
                            answers
                    );
                })
                .sorted(Comparator.comparingInt(QuestionExamResponse::getOrderIndex))
                .toList();
        return new ExamResponse(
                exam.getExamId(),
                exam.getTitle(),
                exam.getTeacher().getUser().getFirstName() + " " + exam.getTeacher().getUser().getLastName(),
                exam.getType().name(),
                exam.getLevel().getLevelName(),
                exam.getTotalQuestions(),
                exam.getTimeLimit(),
                questionResponses
        );
    }

    public List<ExamsResponse> getExamsByTeacher(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));
        Teacher teacher = teacherRepository.findByUser(user)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found with user: " + user.toString()));

        List<Exam> exams = examRepository.findAllByTeacherAndDeletedFalse(teacher);

        return exams.stream().map(exam -> {
            ExamsResponse response = new ExamsResponse();
            response.setExamId(exam.getExamId());
            response.setTitle(exam.getTitle());
            response.setTeacherName(exam.getTeacher().getUser().getFirstName() + " " + exam.getTeacher().getUser().getLastName());
            response.setTypeOfExam(exam.getType().name());

            // Check if exam has any questions
            if (!exam.getQuestionExams().isEmpty()) {
                response.setTypeOfQuestion(
                        exam.getQuestionExams()
                                .stream()
                                .findFirst()
                                .map(qe -> qe.getQuestion().getQuestionType().toString())
                                .orElse(null)
                );
            } else {
                response.setTypeOfQuestion(null);
            }

            response.setLevel(exam.getLevel().getLevelName());
            response.setTimeLimit(exam.getTimeLimit());
            response.setCreatedAt(exam.getCreatedAt());
            response.setNumberOfQuestion(exam.getQuestionExams().size());

            logger.warn("Response: {}", response);
            return response;
        }).toList();
    }

    public List<ExamsResponse> getExamsByLearner(String roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found with ID: " + roomId));

        Learner learner = learnerRepository.findByUser_UserId(room.getLearner().getUser().getUserId())
                .orElseThrow(() -> new IllegalArgumentException("Learner not found with ID: " + room.getLearner().getUser().getUserId()));
        logger.warn("Getting exams for learner: {}", room.getLearner().getUser().getUserId());

        List<Exam> exams = examRepository.getExamsByTeacher(room.getCourse().getTeacher());
        logger.warn("Exams: {}", exams);

        return exams.stream().map(exam -> {
            ExamsResponse response = new ExamsResponse();
            response.setExamId(exam.getExamId());
            response.setTitle(exam.getTitle());
            response.setTeacherName(exam.getTeacher().getUser().getFirstName() + " " + exam.getTeacher().getUser().getLastName());
            response.setTypeOfExam(exam.getType().name());

            // Check if exam has any questions
            if (!exam.getQuestionExams().isEmpty()) {
                response.setTypeOfQuestion(
                        exam.getQuestionExams()
                                .stream()
                                .findFirst()
                                .map(qe -> qe.getQuestion().getQuestionType().toString())
                                .orElse(null)
                );
            } else {
                response.setTypeOfQuestion(null);
            }

            response.setLevel(exam.getLevel().getLevelName());
            response.setTimeLimit(exam.getTimeLimit());
            response.setCreatedAt(exam.getCreatedAt());
            response.setNumberOfQuestion(exam.getQuestionExams().size());

            // Logic to determine exam status
            ExamStatus status = determineExamStatus(exam, learner);
            response.setStatus(status);

            logger.warn("Response: {}", response);
            return response;
        }).toList();
    }


    @Transactional
    public LearnerExamResponse assignExamToLearner(String roomId, LearnerExamRequest learnerExamRequest) {
        // Validate exam exists
        Exam exam = examRepository.findById(learnerExamRequest.getExamId())
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found with ID: " + learnerExamRequest.getExamId()));
        // Validate room exists
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + roomId));
        // Validate learner exists
        Learner learner = learnerRepository.findByUser_UserId(room.getLearner().getUser().getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Learner not found with ID: " + room.getLearner().getUser().getUserId()));

        // Check if the learner already has this exam assigned
        if (learnerExamRepository.findByLearnerAndExam(learner, exam).isPresent()) {
            throw new IllegalStateException("Exam already assigned to this learner");
        }

        // Create new LearnerExam
        LearnerExam learnerExam = LearnerExam.builder()
                .exam(exam)
                .learner(learner)
                .room(room)
                .startedAt(learnerExamRequest.getStartDate())
                .endedAt(learnerExamRequest.getEndDate())
                .submittedCount(learnerExamRequest.getSubmittedCount())
                .allowViewDetail(learnerExamRequest.isAllowViewDetail())
                .examStatus(determineExamStatus(learnerExamRequest.getStartDate(), learnerExamRequest.getEndDate()))
                .build();

        // Save the learner exam
        LearnerExam savedLearnerExam = learnerExamRepository.save(learnerExam);
        eventPublisher.publishEvent(new ExamAssignedEvent(this, learner.getUser(), exam));
        // Return response
        return LearnerExamResponse.builder()
                .examId(exam.getExamId())
                .learnerExamId(savedLearnerExam.getLearnerExamId())
                .title(exam.getTitle())
                .type(exam.getType().toString())
                .levelName(exam.getLevel() != null ? exam.getLevel().getLevelName() : null)
                .totalQuestions(exam.getTotalQuestions())
                .timeLimit(exam.getTimeLimit())
                .startedAt(savedLearnerExam.getStartedAt())
                .endedAt(savedLearnerExam.getEndedAt())
                .createdAt(exam.getCreatedAt())
                .examStatus(savedLearnerExam.getExamStatus())
                .completed(false)
                .build();
    }
    @Transactional
    public void deleteExam(String examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found with ID: " + examId));

        // Check if exam has any submissions
        boolean hasSubmissions = submissionRepository.existsByExam(exam);
        boolean hasLearnerExams = learnerExamRepository.existsByExam(exam);
        if (hasSubmissions || hasLearnerExams) {
            exam.setDeleted(true);
            exam.setDeletedAt(LocalDateTime.now());
            return;
        }
        questionExamRepository.deleteByExam(exam);
        examRepository.delete(exam);
    }

    public void revokeExamFromLearner(String roomId, String examId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found with ID: " + roomId));
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found with ID: " + examId));
        LearnerExam learnerExam = learnerExamRepository.findByLearnerAndExam(room.getLearner(), exam)
                .orElseThrow(() -> new IllegalArgumentException("Learner exam not found with ID: " + examId));

        // Check if learner exam has any submissions
        boolean hasSubmissions = submissionRepository.existsByLearnerExam(learnerExam);
        if (hasSubmissions) {
            throw new IllegalStateException("Cannot revoke exam because there are existing submissions.");
        }

        // Delete learner exam
        learnerExamRepository.delete(learnerExam);
    }

    /*
    The buildExam method is used to create an Exam object from the ExamRequest object, Teacher object, and Level object.
     */

    private Exam buildExam(ExamRequest request, Teacher teacher, Level level) {
        return Exam.builder()
                .teacher(teacher)
                .title(request.getTitle())
                .type(request.getType())
                .level(level)
                .totalQuestions(request.getTotalQuestions())
                .timeLimit(request.getTimeLimit())
                .build();
    }

    private List<QuestionExam> generateQuiz(Exam exam, ExamRequest request) {
        int availableCount = questionRepository.countByTypeAndLevel(
                request.getQuestionType(),
                exam.getLevel().getLevelId()
        );

        // Kiểm tra số lượng câu hỏi có sẵn trong DB
        if (availableCount < request.getTotalQuestions()) {
            throw new IllegalArgumentException(
                    "Not enough questions available for type: " + request.getQuestionType() +
                            " and level: " + exam.getLevel().getLevelName() +
                            " (required: " + request.getTotalQuestions() + ", available: " + availableCount + ")"
            );
        }

        // Lấy số câu tối đa có thể để tránh out of index khi shuffle
        int fetchCount = Math.min(availableCount, request.getTotalQuestions() + 5);

        List<Question> questions = questionRepository
                .findRandomQuestionsByTypeAndLevel(
                        String.valueOf(request.getQuestionType()),
                        exam.getLevel().getLevelId(),
                        fetchCount
                );

        Collections.shuffle(questions);

        return IntStream.range(0, request.getTotalQuestions())
                .mapToObj(i -> buildQuestionExam(exam, questions.get(i), i + 1, 1, request.getQuestionType()))
                .toList();
    }


    private List<QuestionExam> generateTest(Exam exam, ExamRequest request) {
        // Đếm số lượng câu hỏi sẵn có cho từng loại và level
        Map<QuestionType, Integer> availableCounts = Arrays.stream(QuestionType.values())
                .collect(Collectors.toMap(
                        type -> type,
                        type -> questionRepository.countByTypeAndLevel(type, exam.getLevel().getLevelId())
                ));

        // Kiểm tra số lượng câu hỏi cho từng loại (nếu không đủ thì báo lỗi)
        for (QuestionType type : QuestionType.values()) {
            int requiredCount = getQuestionCountByType(type, request);
            int availableCount = availableCounts.getOrDefault(type, 0);
            if (availableCount < requiredCount) {
                throw new IllegalArgumentException(
                        String.format("Not enough questions available for type: %s and level: %s (required: %d, available: %d)",
                                type, exam.getLevel().getLevelName(), requiredCount, availableCount)
                );
            }
        }

        // Lấy câu hỏi theo loại và level (lấy dư 5 câu để tăng tính đa dạng khi trộn)
        Map<QuestionType, List<Question>> questionMap = Arrays.stream(QuestionType.values())
                .collect(Collectors.toMap(
                        type -> type,
                        type -> Optional.ofNullable(
                                        questionRepository.findRandomQuestionsByTypeAndLevel(
                                                type.name(), exam.getLevel().getLevelId(), getQuestionCountByType(type, request) + 5
                                        ))
                                .orElse(Collections.emptyList())
                ));

        List<QuestionExam> examQuestions = new ArrayList<>();
        AtomicInteger orderIndex = new AtomicInteger(1);

        // Xử lý từng loại câu hỏi
        for (QuestionType type : QuestionType.values()) {
            List<Question> questions = questionMap.get(type);
            if (questions.isEmpty()) continue;

            // Trộn câu hỏi để đảm bảo tính ngẫu nhiên
            Collections.shuffle(questions);

            AtomicInteger sectionOrderIndex = new AtomicInteger(1);

            // Get
            questions.stream()
                    .limit(getQuestionCountByType(type, request))
                    .map(question -> buildQuestionExam(
                            exam,
                            question,
                            orderIndex.getAndIncrement(),
                            sectionOrderIndex.getAndIncrement(),
                            type
                    ))
                    .forEach(examQuestions::add);
        }

        return examQuestions;
    }


    private int getQuestionCountByType(QuestionType type, ExamRequest request) {
        return switch (type) {
            case VOCABULARY -> request.getVocabCount();
            case GRAMMAR -> request.getGrammarCount();
            case LISTENING -> request.getListeningCount();
            default -> 0;
        };
    }


    private QuestionExam buildQuestionExam(Exam exam, Question question, int orderIndex, int sectionOrderIndex, QuestionType section) {
        return QuestionExam.builder()
                .exam(exam)
                .question(question)
                .orderIndex(orderIndex)
                .sectionOrderIndex(sectionOrderIndex)
                .section(section)
                .build();
    }

    private ExamStatus determineExamStatus(LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException("Start date and end date cannot be null");
        }

        LocalDateTime now = LocalDateTime.now();
        if (startDate.isAfter(now)) {
            return ExamStatus.UPCOMING;
        } else if (startDate.isBefore(now) && endDate.isAfter(now)) {
            return ExamStatus.IN_PROGRESS;
        } else {
            return ExamStatus.COMPLETED;
        }
    }

    // Helper method to determine exam status based on learner
    private ExamStatus determineExamStatus(Exam exam, Learner learner) {
        List<LearnerExam> learnerExams = learnerExamRepository.findByExamAndLearner(exam, learner);
        if (learnerExams.isEmpty()) {
            return ExamStatus.AVAILABLE;
        }

        List<Submission> submissions = submissionRepository.findSubmissionByLearnerAndExam(learner, exam);
        if (submissions.isEmpty()) {
            return ExamStatus.UPCOMING;
        }

        Submission submission = submissions.getFirst();
        SubmissionStatus submissionStatus = submission.getStatus();

        if (submissionStatus == SubmissionStatus.COMPLETED) {
            return ExamStatus.COMPLETED;
        } else {
            return ExamStatus.IN_PROGRESS;
        }
    }
}
