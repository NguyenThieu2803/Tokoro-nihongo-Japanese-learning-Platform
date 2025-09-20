package com.jlp_backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@RestController
@RequestMapping("/convert")
public class ConvertController {

    @Value("${api.katakana.url}")
    private String apiUrl;

    private final RestClient restClient;

    public ConvertController(RestClient.Builder restClientBuilder) {
        this.restClient = restClientBuilder.build();
    }

    @GetMapping("/katakana")
    public ResponseEntity<String> convertToKatakana(@RequestParam String q) {
        try {
            String response = restClient.get()
                    .uri(apiUrl + "?q=" + q)
                    .retrieve()
                    .body(String.class);
            assert response != null;
            String cleanResponse = response.replaceAll("[^\\p{IsKatakana}]", "");
            return ResponseEntity.ok(cleanResponse);
        } catch (RestClientResponseException e) {
            return ResponseEntity.status(e.getStatusCode()).body("Error: " + e.getMessage());
        }
    }
}
