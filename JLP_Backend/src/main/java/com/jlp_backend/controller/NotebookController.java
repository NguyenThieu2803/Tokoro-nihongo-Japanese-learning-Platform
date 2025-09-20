package com.jlp_backend.controller;

import com.jlp_backend.dto.request.NotebookRequest;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.NotebookResponse;
import com.jlp_backend.service.NoteBookService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notebooks")
@RequiredArgsConstructor
public class NotebookController {

    private final NoteBookService notebookService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<NotebookResponse>>> getNotebooks(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        List<NotebookResponse> notebooks = notebookService.getAllNotebooks(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Successful List Notebook", notebooks));
    }

    @GetMapping("/{notebookId}")
    public ResponseEntity<ApiResponse<NotebookResponse>> getNotebookById(@PathVariable String notebookId, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        NotebookResponse notebook = notebookService.getNotebookById(notebookId, userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Successful Notebook", notebook));
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<NotebookResponse>> createNotebook(@RequestBody NotebookRequest request, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        NotebookResponse notebook = notebookService.createNotebook(request, userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Create Notebook Successful", notebook));
    }

    @PutMapping("/update/{notebookId}")
    public ResponseEntity<ApiResponse<NotebookResponse>> updateNotebook(@PathVariable String notebookId, @RequestBody NotebookRequest request, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        NotebookResponse notebook = notebookService.updateNotebook(notebookId, request.getName(), userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Update Notebook Successful", notebook));
    }

    @DeleteMapping("/delete/{notebookId}")
    public ResponseEntity<ApiResponse<String>> deleteNotebook(@PathVariable String notebookId, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        notebookService.deleteNotebook(notebookId, userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Delete Notebook Successful", notebookId));
    }


}


