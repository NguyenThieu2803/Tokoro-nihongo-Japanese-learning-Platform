package com.jlp_backend.dto;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class NotificationDto {
    private String id;
    private String userId;
    private String content;
    private boolean isRead;
    private LocalDateTime createdAt;
}