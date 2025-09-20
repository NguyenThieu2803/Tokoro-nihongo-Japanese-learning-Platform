package com.jlp_backend.event;

import com.jlp_backend.entity.Room;
import com.jlp_backend.entity.User;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEvent;

@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ResourceUploadedEvent extends ApplicationEvent {
     final User teacher;
     final Room room;
     final String resourceName;

    public ResourceUploadedEvent(Object source, User teacher, Room room, String resourceName) {
        super(source);
        this.teacher = teacher;
        this.room = room;
        this.resourceName = resourceName;
    }
}


