package com.jlp_backend.event;

import com.jlp_backend.entity.Course;
import com.jlp_backend.entity.User;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEvent;


@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class CourseEnrollmentEvent extends ApplicationEvent {
     final User teacher;
     final User learner;
     final Course course;

    public CourseEnrollmentEvent(Object source, User teacher, User learner, Course course) {
        super(source);
        this.teacher = teacher;
        this.learner = learner;
        this.course = course;
    }
}