package com.jlp_backend.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PayOSRequest {
    Long orderCode;
    String courseId;
    Integer amount;
    String description;
    String cancelUrl;
    String returnUrl;
    Long expiredAt;
    List<ItemDTO> items;
    String signature ;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemDTO {
        String name;
        Integer quantity;
        double price;
    }
}