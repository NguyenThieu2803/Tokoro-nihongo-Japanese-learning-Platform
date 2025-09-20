package com.jlp_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class TransactionResponse {
    String transactionId;
    Integer amount;
    String userId;
    String userName;
    String courseId;
    String description;
    Long orderCode;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
    String status;
    String paymentLinkId;
}
