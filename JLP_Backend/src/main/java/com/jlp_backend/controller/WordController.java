package com.jlp_backend.controller;

import com.jlp_backend.dto.request.WordRequest;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.WordResponse;
import com.jlp_backend.entity.Word;
import com.jlp_backend.service.WordService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/word")
@RequiredArgsConstructor
public class WordController {
    private final WordService wordService;

    @GetMapping("/notebook/{notebookId}")
    public ResponseEntity<ApiResponse<List<WordResponse>>> getAllWordByNotebookId(
            @PathVariable String notebookId
    ) {
        List<Word> wordList = wordService.getAllWordByNotebookId(notebookId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Successful", WordResponse.convertToResponseList(wordList)));
    }

    @GetMapping("/{wordId}")
    public ResponseEntity<ApiResponse<WordResponse>> getWordById(@PathVariable String wordId) {
        WordResponse wordResponse = wordService.getWordById(wordId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Successful", wordResponse));
    }

    @PostMapping("/import/{notebookId}")
    public ResponseEntity<ApiResponse> importFileExcel(@PathVariable String notebookId, @RequestBody List<WordRequest> wordRequests) {
        List<Word> words = wordService.importFileExcel(notebookId, wordRequests);
        return ResponseEntity.ok(new ApiResponse<>(true, "Import Successful", words));
    }

    @PostMapping("/notebook/{notebookId}/create")
    public ResponseEntity<ApiResponse> createWord(@PathVariable String notebookId, @RequestBody WordRequest word) {
        WordResponse wordResponse = wordService.createWord(notebookId, word);
        return ResponseEntity.ok(new ApiResponse<>(true, "Create Successful", wordResponse));
    }

    @PutMapping("/{wordId}/update")
    public ResponseEntity<ApiResponse> updateWord(@PathVariable String wordId, @RequestBody WordRequest word) {
        WordResponse wordResponse = wordService.updateWord(wordId, word);
        return ResponseEntity.ok(new ApiResponse<>(true, "Update Successful", wordResponse));
    }

    @DeleteMapping("/{wordId}/delete")
    public ResponseEntity<ApiResponse> deleteWord(@PathVariable String wordId) {
        wordService.deleteWord(wordId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Delete Successful", null));
    }
}
