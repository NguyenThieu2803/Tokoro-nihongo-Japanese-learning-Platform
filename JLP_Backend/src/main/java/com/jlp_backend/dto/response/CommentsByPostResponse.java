package com.jlp_backend.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@AllArgsConstructor
@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CommentsByPostResponse {
    Long id;
    String content;
    String createdAt;
    String userId;
    Long postId;
    String avatarUrl;
    String firstName;
    List<CommentsByPostResponse> replies;
    Long parentCommentId;
}
