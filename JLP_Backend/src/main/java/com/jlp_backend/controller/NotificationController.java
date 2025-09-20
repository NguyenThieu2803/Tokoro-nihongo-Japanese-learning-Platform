package com.jlp_backend.controller;

import com.jlp_backend.dto.CreateNotificationRequest;
import com.jlp_backend.dto.NotificationDto;
import com.jlp_backend.entity.Notification;
import com.jlp_backend.entity.User;
import com.jlp_backend.repository.UserRepository;
import com.jlp_backend.service.interfaces.NotificationService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequiredArgsConstructor
@RequestMapping("/notifications")
public class NotificationController {


    private final NotificationService notificationService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<NotificationDto>> getUserNotifications(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        User user = userRepository.findById(userId).orElse(null);
        List<Notification> notifications = notificationService.getAllForUser(user);
        List<NotificationDto> dtos = notifications.stream()
                .map(this::convertToDto)
                .toList();
        return ResponseEntity.ok(dtos);
    }

    @PutMapping("/{id}/read")
    public void markAsRead(@PathVariable String id) {
        notificationService.markAsRead(id);
    }

    @PutMapping("/mark-all-read")
    public void markAllAsRead(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        User user = userRepository.findById(userId).orElse(null);
        notificationService.markAllAsRead(user);
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotification(@PathVariable String id) {
        notificationService.deleteNotification(id);
        return ResponseEntity.ok().build();
    }

    private NotificationDto convertToDto(Notification notification) {
        return NotificationDto.builder()
                .id(notification.getId())
                .userId(notification.getUser().getUserId())
                .content(notification.getContent())
                .isRead(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}