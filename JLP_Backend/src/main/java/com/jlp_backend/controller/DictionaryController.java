package com.jlp_backend.controller;

import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.DictionaryResponse;
import com.jlp_backend.service.DictionaryService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

@RestController
@RequiredArgsConstructor
public class DictionaryController {
    private final DictionaryService dictionaryService;

    @GetMapping("/dictionary/search")
    public ResponseEntity<ApiResponse<DictionaryResponse>> searchWord(@RequestParam String keyword) {
        DictionaryResponse result = dictionaryService.searchWord(keyword);
        if (result == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }
        return ResponseEntity.ok(new ApiResponse<>(true, "Word found successfully!", result));
    }

    @GetMapping("/dictionary/raw")
    public String getDataWord(@RequestParam String keyword) {
        String apiUrl = "https://jisho.org/api/v1/search/words?keyword=" + keyword;
        RestTemplate restTemplate = new RestTemplate();
        return restTemplate.getForObject(apiUrl, String.class);
    }

    @GetMapping("/dictionary-explorer")
    public ResponseEntity<ApiResponse<String>> searchWordExplorer(@RequestParam String keyword, HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");
        String result = dictionaryService.searchWordExplorer(userId, keyword);
        if (result == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }
        return ResponseEntity.ok(new ApiResponse<>(true, "Word found successfully!", result));
    }
}