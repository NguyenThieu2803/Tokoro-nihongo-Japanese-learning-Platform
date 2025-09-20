package com.jlp_backend.dto.response;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PayOSResponse {
    String code;
    String desc;
    Data data;
    String signature;

    @Getter
    @Setter
    @FieldDefaults(level = AccessLevel.PRIVATE)
    public static class Data {
        String bin;
        String accountNumber;
        String accountName;
        Integer amount;
        String description;
        Long orderCode;
        String currency;
        String paymentLinkId;
        String status;
        Long expiredAt;
        String checkoutUrl;
        String qrCode;
    }
}