package com.jlp_backend.event;

import com.jlp_backend.entity.User;
import com.jlp_backend.entity.exam.Exam;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEvent;


@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ExamAssignedEvent extends ApplicationEvent {
      final User user;
      final Exam exam;

    public ExamAssignedEvent(Object source,User user,Exam exam) {
        super(source);
        this.user = user;
        this.exam = exam;
    }
}
