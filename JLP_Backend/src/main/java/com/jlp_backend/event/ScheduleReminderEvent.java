package com.jlp_backend.event;

import com.jlp_backend.entity.Course;
import com.jlp_backend.entity.Schedule;
import com.jlp_backend.entity.User;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEvent;

@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ScheduleReminderEvent extends ApplicationEvent {
     final User user;
     final Schedule schedule;
     final Course course;

    public ScheduleReminderEvent(Object source, User user, Schedule schedule, Course course) {
        super(source);
        this.user = user;
        this.schedule = schedule;
        this.course = course;
    }

    // Getters
}
