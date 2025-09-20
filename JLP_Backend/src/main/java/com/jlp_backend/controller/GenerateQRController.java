package com.jlp_backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/generate-qr")
public class GenerateQRController {
    @GetMapping
    public String generateQR(
            @RequestParam String bankCode,
            @RequestParam String accountNumber,
            @RequestParam(required = false, defaultValue = "0") int amount) {
        return String.format("https://api.vietqr.io/image/%s-%s-cfIG2l8.jpg?amount=%d",
                bankCode, accountNumber, amount);
    }
}
