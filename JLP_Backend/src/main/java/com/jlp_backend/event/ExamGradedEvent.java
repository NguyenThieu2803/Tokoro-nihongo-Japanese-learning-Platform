package com.jlp_backend.event;

import com.jlp_backend.entity.User;
import com.jlp_backend.entity.exam.Exam;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEvent;
@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ExamGradedEvent extends ApplicationEvent {
     final User learner;
     final Exam exam;
     final double score;

    public ExamGradedEvent(Object source, User learner, Exam exam, double score) {
        super(source);
        this.learner = learner;
        this.exam = exam;
        this.score = score;
    }

    // Getters
}
