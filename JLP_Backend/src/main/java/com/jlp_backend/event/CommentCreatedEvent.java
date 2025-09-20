package com.jlp_backend.event;

import com.jlp_backend.entity.User;
import com.jlp_backend.entity.forum.ForumPost;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEvent;

@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class CommentCreatedEvent extends ApplicationEvent {
    final User author;
    final User recipient;
    final ForumPost forumPost;
    final String commentContent;

    public CommentCreatedEvent(Object source, User author, User recipient,ForumPost forumPost, String commentContent) {
        super(source);
        this.author = author;
        this.recipient = recipient;
        this.commentContent = commentContent;
        this.forumPost = forumPost;
    }
}