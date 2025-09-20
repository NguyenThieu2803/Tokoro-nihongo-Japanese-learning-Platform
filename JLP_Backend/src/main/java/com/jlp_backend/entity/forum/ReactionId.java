package com.jlp_backend.entity.forum;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class ReactionId implements Serializable {
    String user; // Đại diện cho userId kiểu String
    Long post;   // Đại diện cho postId kiểu Long

    // Equals và HashCode (bắt buộc cho composite key)
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        ReactionId that = (ReactionId) o;
        return user.equals(that.user) && post.equals(that.post);
    }

    @Override
    public int hashCode() {
        return Objects.hash(user, post);
    }
}