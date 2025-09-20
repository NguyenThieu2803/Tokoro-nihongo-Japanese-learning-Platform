package com.jlp_backend.event;
import com.jlp_backend.entity.User;
import com.jlp_backend.entity.forum.Comment;
import com.jlp_backend.entity.forum.ForumPost;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEvent;

@Getter
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ReplyCreatedEvent extends ApplicationEvent {
    final User author;
    final User recipient;
    final ForumPost forumPost;
    final Comment parentComment;
    final String replyContent;

    public ReplyCreatedEvent(Object source, User author, User recipient,
                            ForumPost forumPost, Comment parentComment, String replyContent) {
        super(source);
        this.author = author;
        this.recipient = recipient;
        this.forumPost = forumPost;
        this.parentComment = parentComment;
        this.replyContent = replyContent;
    }
}