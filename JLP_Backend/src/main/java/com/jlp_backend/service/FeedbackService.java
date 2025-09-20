package com.jlp_backend.service;

import com.jlp_backend.dto.request.FeedbackRequest;
import com.jlp_backend.dto.response.FeedbackResponse;
import com.jlp_backend.entity.Feedback;
import com.jlp_backend.entity.Room;
import com.jlp_backend.entity.Teacher;
import com.jlp_backend.entity.User;
import com.jlp_backend.enums.Role;
import com.jlp_backend.repository.FeedbackRepository;
import com.jlp_backend.repository.RoomRepository;
import com.jlp_backend.repository.TeacherRepository;
import com.jlp_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Date;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FeedbackService {
    private final FeedbackRepository feedbackRepository;
    private final TeacherRepository teacherRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository; // Add UserRepository

    public double getAverageRatingByTeacher(String teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found with id: " + teacherId));
        return feedbackRepository.getAverageRatingByTeacher(teacher);
    }

    // create feedback from learner to course of teacher
    @Transactional
    public void createFeedback(FeedbackRequest request, String roomId, String userId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found with id: " + roomId));
        
        // Verify that the user is the learner associated with the room
        if (!room.getLearner().getUser().getUserId().equals(userId)) {
            throw new IllegalArgumentException("You are not authorized to create feedback for this room");
        }
        
        Feedback feedback = new Feedback();
        feedback.setRating(request.getRating());
        feedback.setComment(request.getComment());
        feedback.setLearner(room.getLearner());
        feedback.setTeacher(room.getCourse().getTeacher());
        feedback.setCourse(room.getCourse());
        feedback.setCreatedAt(LocalDateTime.now());
        feedbackRepository.save(feedback);
    }

    // update feedback
    public void updateFeedback(String userId, String feedbackId, FeedbackRequest request) {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new IllegalArgumentException("Feedback not found with id: " + feedbackId));
        
        // Get the current user instead of the feedback creator
        User currentUser = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        
        // Check if the current user is admin or the owner of the feedback
        if (currentUser.getRoles().stream().anyMatch(role -> role.getName().equals(Role.ADMIN.name())) ||
                feedback.getLearner().getUser().getUserId().equals(userId)) {
            feedback.setRating(request.getRating());
            feedback.setComment(request.getComment());

            feedbackRepository.save(feedback);
        } else {
            throw new IllegalArgumentException("You are not allowed to update this feedback. Due to you are not the owner of this feedback");
        }
    }

    // delete feedback
    public void deleteFeedback(String userId, String feedbackId) {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new IllegalArgumentException("Feedback not found with id: " + feedbackId));
        
        // Get the current user instead of the feedback creator
        User currentUser = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        
        // Check if the current user is admin or the owner of the feedback
        if (currentUser.getRoles().stream().anyMatch(role -> role.getName().equals(Role.ADMIN.name())) ||
                feedback.getLearner().getUser().getUserId().equals(userId)) {
            feedbackRepository.delete(feedback);
        } else {
            throw new IllegalArgumentException("You are not allowed to delete this feedback. Due to you are not the owner of this feedback");
        }
    }

    // get all feedback by teacher
    public List<FeedbackResponse> getAllFeedbackByTeacher(String teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found with id: " + teacherId));


        List<Feedback> feedback = feedbackRepository.findByTeacher(teacher);
        return feedback.stream()
                .map(f -> new FeedbackResponse(
                        f.getFeedbackId(),
                        f.getRating(),
                        f.getComment(),
                        f.getLearner().getUser().getFullName().toString(),
                        f.getCourse().getTitle(),
                        Date.from(f.getCreatedAt().toInstant(ZoneOffset.UTC))))
                .toList();
    }

    // get all feedback by learner
    public List<FeedbackResponse> getAllFeedbackByLearner(String roomId, String userId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found with id: " + roomId));
        // Verify that the user is the learner associated with the room
        if (!room.getLearner().getUser().getUserId().equals(userId)) {
            throw new IllegalArgumentException("You are not authorized to create feedback for this room");
        }
        List<Feedback> feedback = feedbackRepository.findByLearner(room.getLearner());
        return feedback.stream()
                .map(f -> new FeedbackResponse(
                        f.getFeedbackId(),
                        f.getRating(),
                        f.getComment(),
                        f.getLearner().getUser().getFullName().toString(),
                        f.getCourse().getTitle(),
                        Date.from(f.getCreatedAt().toInstant(ZoneOffset.UTC))))
                .toList();
    }
}
