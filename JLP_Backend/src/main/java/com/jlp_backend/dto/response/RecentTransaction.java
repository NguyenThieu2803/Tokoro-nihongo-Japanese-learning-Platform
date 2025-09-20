package com.jlp_backend.dto.response;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class RecentTransaction {
    String transactionId;
    String userId;
    String fullName;
    String avatar;
    String title;
    long amount;
    Date date;
    String status;
}
