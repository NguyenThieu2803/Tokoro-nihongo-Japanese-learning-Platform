package com.jlp_backend.entity.forum;

import com.jlp_backend.entity.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class Reaction {
    @EmbeddedId
    ReactionId id;

    @ManyToOne
    @MapsId("user") // Ánh xạ user trong ReactionId tới User entity
    @JoinColumn(name = "user_id")
    User user;

    @ManyToOne
    @MapsId("post") // Ánh xạ post trong ReactionId tới ForumPost entity
    @JoinColumn(name = "post_id")
    ForumPost post;

    // Logic đồng bộ ReactionId khi set user hoặc post
    public void setUser(User user) {
        this.user = user;
        if (user != null && id != null) {
            this.id.setUser(user.getUserId());
        }
    }

    public void setPost(ForumPost post) {
        this.post = post;
        if (post != null && id != null) {
            this.id.setPost(post.getId());
        }
    }
}