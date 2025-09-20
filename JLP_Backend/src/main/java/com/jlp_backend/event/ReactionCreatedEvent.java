package com.jlp_backend.event;

import com.jlp_backend.entity.User;
import com.jlp_backend.entity.forum.ForumPost;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEvent;

@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ReactionCreatedEvent extends ApplicationEvent {
    final User reactor;          // User who created the reaction
    final User postAuthor;       // Author of the post
    final ForumPost forumPost;   // The post that was reacted to

    public ReactionCreatedEvent(Object source, User reactor, User postAuthor, ForumPost forumPost) {
        super(source);
        this.reactor = reactor;
        this.postAuthor = postAuthor;
        this.forumPost = forumPost;
    }
}