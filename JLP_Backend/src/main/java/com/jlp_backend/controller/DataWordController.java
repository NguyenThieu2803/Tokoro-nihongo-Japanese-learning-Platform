package com.jlp_backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/data-word")
public class DataWordController {
    @GetMapping
    public String getDataWord(@RequestParam String keyword) {
        String apiUrl = "https://jisho.org/api/v1/search/words?keyword=" + keyword;
        RestTemplate restTemplate = new RestTemplate();
        return restTemplate.getForObject(apiUrl, String.class);
    }
}
