package com.jlp_backend.dto;

import com.jlp_backend.entity.Notification;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationMessage {
    private String userId;
    private String title;
    private String content;
    private String type;

    public static NotificationMessage fromNotification(Notification notification) {
        return NotificationMessage.builder()
                .userId(notification.getUser().getUserId())
                .title(notification.getTitle())
                .content(notification.getContent())
                .type(notification.getType() != null ? notification.getType().name() : null)
                .build();
    }
}