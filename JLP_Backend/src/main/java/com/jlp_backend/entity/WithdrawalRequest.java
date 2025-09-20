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
@Table(name = "withdrawal_request")
public class WithdrawalRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String withdrawalRequestId;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    User user;

    @Column(name = "account_holder", nullable = false)
    String accountHolder; // Chủ tài khoản

    @Column(name = "account_number", nullable = false)
    String accountNumber; // Số tài khoản (STK)

    @Column(name = "bank_code", nullable = false)
    String bankCode; // Mã ngân hàng

    @Column(name = "amount", nullable = false)
    Double amount;

    @Column(name = "withdrawal_type")
    String withdrawalType;

    @Column(name = "description")
    String description;

    @Column(name = "status", nullable = false)
    String status;
    @Column
    String role;
    @Column(name = "created_at", nullable = false)
    LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    LocalDateTime updatedAt;


}