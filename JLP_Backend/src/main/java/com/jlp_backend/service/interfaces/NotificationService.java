package com.jlp_backend.service.interfaces;

import com.jlp_backend.entity.Notification;
import com.jlp_backend.entity.User;
import com.jlp_backend.enums.NotificationType;

import java.util.List;

public interface NotificationService {
    void createNotification(User user, String content, String title, NotificationType type);

    List<Notification> getAllForUser(User user);

    void saveNotification(Notification notification);

    void markAsRead(String notificationId);

    void markAllAsRead(User user);

    void deleteNotification(String notificationId);
}
