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
public class WithdrawalRequestHistoryResponse {
    String withdrawalRequestId;
    Double amount;
    String status;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
