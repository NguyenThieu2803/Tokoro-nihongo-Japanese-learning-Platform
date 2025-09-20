package com.jlp_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@AllArgsConstructor
@Getter
@Data
@Setter
public class ShowPostResponse {
    Long id;
    String title;
    String content;
    String imageUrl;
    String category;
    Object author;
    String createdAt;
    int likes;
    int comments;
    String avatarUrl;
}
