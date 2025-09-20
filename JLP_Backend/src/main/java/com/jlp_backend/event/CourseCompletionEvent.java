package com.jlp_backend.event;

import com.jlp_backend.entity.Course;
import com.jlp_backend.entity.User;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEvent;

@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class CourseCompletionEvent extends ApplicationEvent {
    private final User learner;
    private final User teacher;
    private final Course course;

    public CourseCompletionEvent(Object source, User learner, User teacher, Course course) {
        super(source);
        this.learner = learner;
        this.teacher = teacher;
        this.course = course;
    }

    // Getters
}
