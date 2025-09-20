package com.jlp_backend.service;

import com.jlp_backend.dto.NotificationMessage;
import com.jlp_backend.entity.Notification;
import com.jlp_backend.entity.User;
import com.jlp_backend.enums.NotificationType;
import com.jlp_backend.repository.NotificationRepository;
import com.jlp_backend.service.interfaces.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
@RequiredArgsConstructor
@Service
public class NotificationServiceImpl implements NotificationService {


    private final NotificationRepository repository;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    public void createNotification(User user, String content, String title, NotificationType type) {
        Notification noti = Notification.builder()
                .user(user)
                .content(content)
                .createdAt(LocalDateTime.now())
                .title(title)
                .type(type)// Add a default title
                .isRead(false)// Set a default type
                .build();

        noti = repository.save(noti);

        // Send WebSocket notification
        sendRealTimeNotification(noti);
    }

    @Override
    public List<Notification> getAllForUser(User user) {
        return repository.findByUserOrderByCreatedAt(user);
    }

    @Override
    public void saveNotification(Notification notification) {
        notification = repository.save(notification);
        // Send WebSocket notification
        sendRealTimeNotification(notification);
    }

    private void sendRealTimeNotification(Notification notification) {
        NotificationMessage message = NotificationMessage.fromNotification(notification);
        messagingTemplate.convertAndSend(
                "/topic/notifications/" + notification.getUser().getUserId(),
                message
        );
    }

    @Override
    public void markAsRead(String notificationId) {
        repository.findById(notificationId)
                .ifPresent(notification -> {
                    notification.setRead(true);
                    notification = repository.save(notification);

                    // Optionally send WebSocket update about the status change
                    sendStatusUpdateNotification(notification);
                });
    }

    @Override
    public void markAllAsRead(User user) {
        List<Notification> unreadNotifications = repository.findByUserAndIsReadFalse(user);
        if (!unreadNotifications.isEmpty()) {
            unreadNotifications.forEach(notification -> notification.setRead(true));
            repository.saveAll(unreadNotifications);

            // Send a refresh signal to the client
            messagingTemplate.convertAndSend(
                    "/topic/notifications/refresh/" + user.getUserId(),
                    true
            );
        }
    }
    @Override
    public void deleteNotification(String notificationId) {
        repository.findById(notificationId).ifPresent(notification -> {
            repository.delete(notification);

            // Optionally notify via WebSocket if you're using it
            messagingTemplate.convertAndSend(
                    "/topic/notifications/delete/" + notification.getUser().getUserId(),
                    notificationId
            );
        });
    }
    private void sendStatusUpdateNotification(Notification notification) {
        NotificationMessage message = NotificationMessage.fromNotification(notification);
        messagingTemplate.convertAndSend(
                "/topic/notifications/update/" + notification.getUser().getUserId(),
                message
        );
    }
}
