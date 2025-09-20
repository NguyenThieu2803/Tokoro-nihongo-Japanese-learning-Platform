package com.jlp_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AddCmtResponse {
    private Long id;
    private String content;
    private String userId;
    private Long postId;
    private String nameAuthor;
    private String avatarUrl;
    private String createdAt;
}