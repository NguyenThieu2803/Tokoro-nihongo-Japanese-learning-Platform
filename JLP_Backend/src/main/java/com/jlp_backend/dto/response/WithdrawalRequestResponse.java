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
public class WithdrawalRequestResponse {
    String withdrawalRequestId;
    String userId;
    String nameUser;
    String accountHolder;
    String accountNumber;
    String bankCode;
    Double amount;
    String withdrawalType;
    String description;
    String status;
    String role;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;

}
