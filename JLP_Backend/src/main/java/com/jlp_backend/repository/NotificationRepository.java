package com.jlp_backend.repository;

import com.jlp_backend.entity.Notification;
import com.jlp_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, String> {
    List<Notification> findByUserOrderByCreatedAt(User user);
    List<Notification> findByUserAndIsReadFalse(User user);
}
