package com.jlp_backend.controller;

import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.entity.News;
import com.jlp_backend.service.NewsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/news")
@RequiredArgsConstructor
public class NewsController {
    private final NewsService newsService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<News> >> getAllNews() {
        return ResponseEntity.ok(new ApiResponse<>(true, "TOOOOO", newsService.getAllNews()));
    }
}
