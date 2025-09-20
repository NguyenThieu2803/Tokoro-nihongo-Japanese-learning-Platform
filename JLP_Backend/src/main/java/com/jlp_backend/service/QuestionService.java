package com.jlp_backend.service;

import com.jlp_backend.dto.AnswerDto;
import com.jlp_backend.dto.QuestionDto;
import com.jlp_backend.dto.StatsDto;
import com.jlp_backend.dto.request.QuestionRequest;
import com.jlp_backend.dto.request.UpdateQuestionRequest;
import com.jlp_backend.dto.response.QuestionResponse;
import com.jlp_backend.dto.response.QuestionStatsResponse;
import com.jlp_backend.dto.response.QuestionsResponse;
import com.jlp_backend.entity.Level;
import com.jlp_backend.entity.Teacher;
import com.jlp_backend.entity.User;
import com.jlp_backend.entity.exam.Answer;
import com.jlp_backend.entity.exam.Question;
import com.jlp_backend.enums.FileType;
import com.jlp_backend.enums.examEnums.QuestionType;
import com.jlp_backend.repository.*;
import com.jlp_backend.util.FileUploadUtil;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuestionService {
    private static final Logger logger = LoggerFactory.getLogger(QuestionService.class);
    private final TeacherRepository teacherRepository;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final LevelRepository levelRepository;
    private final QuestionExamRepository questionExamRepository;
    private final CloudinaryService cloudinaryService;
    private final UserRepository userRepository;

    @Transactional
    public void importQuestions(QuestionRequest request, Map<Integer, MultipartFile> audioFiles, Map<Integer, MultipartFile> imageFiles, String userId) {
        Level level = getLevel(request.getLevel());
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));
        Teacher teacher = getTeacher(user);

        List<QuestionDto> questions = request.getQuestions();
        for (int i = 0; i < questions.size(); i++) {
            QuestionDto questionDto = questions.get(i);
            Question question = buildQuestion(questionDto, request.getTypeOfQuestion(), teacher, level);
            uploadAudio(audioFiles.get(i), question);
            uploadImage(imageFiles.get(i), question);
            question = questionRepository.save(question);
            saveAnswers(questionDto, question);
        }
    }


    @Transactional(readOnly = true)
    public QuestionResponse getQuestionBlockById(String questionId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new IllegalArgumentException("Question not found with ID: " + questionId));

        // Mapping question to response
        QuestionResponse response = new QuestionResponse();
        response.setQuestionId(question.getQuestionId());
        response.setContent(question.getQuestionText());
        response.setAudio(question.getAudioUrl());
        response.setImage(question.getImageUrl());
        response.setTypeOfQuestion(question.getQuestionType().name());
        response.setLevel(question.getLevel().getLevelName());

        // Get answers of the question
        List<AnswerDto> answerDtos = question.getAnswers().stream()
                .map(answer -> {
                    AnswerDto answerDto = new AnswerDto();
                    answerDto.setAnswerId(answer.getAnswerId());
                    answerDto.setText(answer.getContent());
                    answerDto.setCorrect(answer.isCorrect());
                    return answerDto;
                }).toList();

        response.setAnswers(answerDtos);

        return response;
    }

    public List<QuestionsResponse> getAllQuestionsByTeacher(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));
        Teacher teacher = getTeacher(user);

        // Get all questions by teacher
        List<Question> questions = questionRepository.findAllByTeacherAndDeletedFalse(teacher);

        return questions.stream().map(question -> {
            QuestionsResponse response = new QuestionsResponse();
            response.setQuestionId(question.getQuestionId());
            response.setContent(question.getQuestionText());
            response.setAudio(question.getAudioUrl());
            response.setImage(question.getImageUrl());
            response.setTypeOfQuestion(question.getQuestionType().name());
            response.setLevel(question.getLevel().getLevelName());
            response.setCreatedAt(question.getCreatedAt());
            response.setNumberOfAnswer(question.getAnswers().size());

            return response;
        }).toList();
    }

    @Transactional
    public void updateQuestionWithAnswers(String id, UpdateQuestionRequest request) throws IOException {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Question not found"));

        // Update question details
        question.setQuestionText(request.getContent());
        question.setQuestionText(request.getContent());
        question.setQuestionType(
                request.getTypeOfQuestion() != null
                        ? QuestionType.valueOf(request.getTypeOfQuestion().toUpperCase())
                        : question.getQuestionType()
        );
        question.setLevel(
                request.getLevel() != null
                        ? getLevel(request.getLevel())
                        : question.getLevel()
        );

        // Handle audio file
        handleUpdateAudioFile(request, question);
        // Handle image file
        handleUpdateImageFile(request, question);

        // Update answers
        updateAnswers(question, request.getAnswers());

        questionRepository.save(question);
    }

    @Transactional
    public void deleteQuestion(String questionId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new IllegalArgumentException("Question not found with ID: " + questionId));

        boolean isUsedInExam = questionExamRepository.existsByQuestion(question);
        if (isUsedInExam) {
            question.setDeleted(true);
            question.setDeletedAt(LocalDateTime.now());
            questionRepository.save(question);
            return;
        }
        questionRepository.delete(question);
        answerRepository.deleteAll(question.getAnswers());
    }

    public QuestionStatsResponse getQuestionStats(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));
        Teacher teacher = getTeacher(user);
        StatsDto vocabularyStats = questionRepository.getStatsByType(QuestionType.VOCABULARY, teacher);
        StatsDto grammarStats = questionRepository.getStatsByType(QuestionType.GRAMMAR, teacher);
        StatsDto listeningStats = questionRepository.getStatsByType(QuestionType.LISTENING, teacher);


        return new QuestionStatsResponse(
                List.of(vocabularyStats),
                List.of(grammarStats),
                List.of(listeningStats)
        );
    }


    /*
     * Helper methods
     */
    private Level getLevel(String levelName) {
        return levelRepository.getLevelByLevelName(levelName)
                .orElseThrow(() -> new IllegalArgumentException("Invalid level: " + levelName));
    }

    private Teacher getTeacher(User user) {
        return teacherRepository.findByUser(user)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found with user: " + user.toString()));
    }

    private Question buildQuestion(QuestionDto questionDto, String typeOfQuestion, Teacher teacher, Level level) {
        Question question = new Question();
        question.setTeacher(teacher);
        question.setQuestionText(questionDto.getContent());
        question.setQuestionType(QuestionType.valueOf(typeOfQuestion));
        question.setLevel(level);
        return question;
    }

    private void uploadAudio(MultipartFile audioFile, Question question) {
        Optional.ofNullable(audioFile) // Directly use the audioFile passed from the loop
                .filter(audio -> !audio.isEmpty())
                .ifPresent(audio -> question.setAudioUrl(uploadFile(audio, FileType.AUDIO)));
    }

    private void uploadImage(MultipartFile imageFile, Question question) {
        Optional.ofNullable(imageFile) // Directly use the imageFile passed from the loop
                .filter(image -> !image.isEmpty())
                .ifPresent(image -> question.setImageUrl(uploadFile(image, FileType.IMAGE)));
    }

    private String uploadFile(MultipartFile file, FileType fileType) {
        try {
            Map<String, Object> result = cloudinaryService.uploadFile(file, null, fileType);
            return (String) result.get("url");
        } catch (Exception e) {
            throw new IllegalArgumentException("Failed to upload " + fileType + ": " + e.getMessage());
        }
    }

    private void saveAnswers(QuestionDto questionDto, Question question) {
        questionDto.getAnswers().forEach(answerDto -> {
            Answer answer = new Answer();
            answer.setContent(answerDto.getText());
            answer.setCorrect(answerDto.isCorrect());
            answer.setQuestion(question);
            answerRepository.save(answer);
        });
    }

    private void updateAnswers(Question question, List<AnswerDto> answers) {
        if (answers == null) {
            return;
        }
        // Create a map of existing answers
        Map<String, Answer> existingAnswers = question.getAnswers().stream()
                .collect(Collectors.toMap(Answer::getAnswerId, answer -> answer));

        // Get all incoming answerIds
        Set<String> incomingAnswerIds = answers.stream()
                .map(AnswerDto::getAnswerId)
                .filter(Objects::nonNull) // Only keep non-null answerId
                .collect(Collectors.toSet());

        // Delete answers that are not in the incoming list
        List<Answer> answersToRemove = existingAnswers.values().stream()
                .filter(answer -> !incomingAnswerIds.contains(answer.getAnswerId()))
                .toList();

        for (Answer answer : answersToRemove) {
            question.getAnswers().remove(answer);
            answerRepository.delete(answer);
        }

        // Add or update answers
        for (AnswerDto answerDto : answers) {
            Answer answer;
            if (answerDto.getAnswerId() == null || answerDto.getAnswerId().isEmpty()) {
                // Add new answer
                answer = new Answer();
            } else {
                // Update existing answer
                answer = existingAnswers.get(answerDto.getAnswerId());
                if (answer == null) {
                    throw new IllegalArgumentException("Answer with ID " + answerDto.getAnswerId() + " does not exist.");
                }
            }

            answer.setContent(answerDto.getText());
            answer.setCorrect(answerDto.isCorrect());
            answer.setQuestion(question);

            answerRepository.save(answer);

            // Add answer to question if it's not already there
            if (!question.getAnswers().contains(answer)) {
                question.getAnswers().add(answer);
            }
        }
    }

    private void handleUpdateAudioFile(UpdateQuestionRequest request, Question question) throws IOException {
        if (request.getAudio() != null) {
            // If upload new file
            String oldAudioId = FileUploadUtil.extractPublicId(question.getAudioUrl());
            logger.warn("Old audio ID: {}", oldAudioId);
            Map<String, Object> uploadResult = cloudinaryService.uploadFile(request.getAudio(), oldAudioId, FileType.AUDIO);
            question.setAudioUrl((String) uploadResult.get("secure_url"));
        } else if (request.getAudioUrl() != null) {
            // If imageUrl is an empty string → Delete old file + set null in DB
            if (request.getAudioUrl().isEmpty()) {
                String oldAudioId = FileUploadUtil.extractPublicId(question.getAudioUrl());
                logger.warn("Old audio ID: {}", oldAudioId);
                if (oldAudioId != null) {
                    cloudinaryService.deleteFile(oldAudioId, FileType.AUDIO);
                }
                question.setAudioUrl(null);
            } else {
                question.setAudioUrl(request.getAudioUrl());
            }
        } else {
            // If both file and URL are null → Delete old file + set null in DB
            String oldAudioId = FileUploadUtil.extractPublicId(question.getAudioUrl());
            logger.warn("Old audio ID: {}", oldAudioId);
            if (oldAudioId != null) {
                cloudinaryService.deleteFile(oldAudioId, FileType.AUDIO);
                question.setAudioUrl(null);
            }
        }
    }

    private void handleUpdateImageFile(UpdateQuestionRequest request, Question question) throws IOException {
        if (request.getImage() != null) {
            // If upload new file
            String oldImageId = FileUploadUtil.extractPublicId(question.getImageUrl());
            logger.warn("Old image ID: {}", oldImageId);
            Map<String, Object> uploadResult = cloudinaryService.uploadFile(request.getImage(), oldImageId, FileType.IMAGE);
            question.setImageUrl((String) uploadResult.get("secure_url"));
        } else if (request.getImageUrl() != null) {
            // If imageUrl is an empty string → Delete old file + set null in DB
            if (request.getImageUrl().isEmpty()) {
                String oldImageId = FileUploadUtil.extractPublicId(question.getImageUrl());
                logger.warn("Old image ID: {}", oldImageId);
                if (oldImageId != null) {
                    cloudinaryService.deleteFile(oldImageId, FileType.IMAGE);
                }
                question.setImageUrl(null);
            } else {
                question.setImageUrl(request.getImageUrl());
            }
        } else {
            // If both file and URL are null → Delete old file + set null in DB
            String oldImageId = FileUploadUtil.extractPublicId(question.getImageUrl());
            logger.warn("Old image ID: {}", oldImageId);
            if (oldImageId != null) {
                cloudinaryService.deleteFile(oldImageId, FileType.IMAGE);
                question.setImageUrl(null);
            }
        }
    }

}