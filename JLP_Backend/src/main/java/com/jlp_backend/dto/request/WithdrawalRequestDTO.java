package com.jlp_backend.dto.request;

import io.micrometer.common.lang.Nullable;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class WithdrawalRequestDTO {
    String userId;
    @NotBlank
    String accountHolder;
    @NotBlank
    String accountNumber;
    @NotBlank
    String bankCode;
    @NotBlank
    Double amount;
    String withdrawalType;
    @NotBlank
    @Nullable
    String description;
}