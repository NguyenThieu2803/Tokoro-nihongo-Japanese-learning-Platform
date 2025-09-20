package com.jlp_backend.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Table(name = "transaction")
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String transactionId;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    User user;

    @Column(nullable = false)
    Long orderCode; // Mã đơn hàng gửi cho payOS
    @Column(nullable = false)
    String courseId; // id khóa học

    @Column(nullable = false)
    Integer amount; // Số tiền giao dịch

    @Column(nullable = false)
    String description;

    @Column(nullable = false)
    LocalDateTime createdAt; // Thời gian tạo giao dịch
    @Column(nullable = false)
    LocalDateTime updatedAt; // Thời gian cập nhật giao dịch
    @Column(nullable = false)
    String status; // Trạng thái: PENDING, SUCCESS, FAILED

    @Column
    String paymentLinkId; // ID thanh toán từ payOS

}