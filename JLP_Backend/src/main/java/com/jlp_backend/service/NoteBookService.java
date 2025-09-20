package com.jlp_backend.service;

import com.jlp_backend.dto.request.NotebookRequest;
import com.jlp_backend.dto.response.NotebookResponse;
import com.jlp_backend.entity.Notebook;
import com.jlp_backend.repository.NotebookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NoteBookService {

    private final NotebookRepository notebookRepository;

    // Tạo một notebook mới
    public NotebookResponse createNotebook(NotebookRequest request, String userId) {
        Notebook notebook = Notebook.builder()
                .name(request.getName())
                .createdDate(LocalDate.now())
                .userId(userId)
                .build();

        Notebook savedNotebook = notebookRepository.save(notebook);
        return mapToResponse(savedNotebook);
    }

    // Lấy tất cả notebook
    public List<NotebookResponse> getAllNotebooks(String userId) {
        List<Notebook> notebooks = notebookRepository.findByUserId(userId);
        return notebooks.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Lấy notebook theo ID
    public NotebookResponse getNotebookById(String notebookId, String userId) {
        Optional<Notebook> notebookOptional = notebookRepository.findByNotebookIdAndUserId(notebookId, userId);
        if (notebookOptional.isPresent()) {
            return mapToResponse(notebookOptional.get());
        } else {
            throw new RuntimeException("Notebook with ID not found: " + notebookId);
        }
    }

    // Cập nhật notebook
    public NotebookResponse updateNotebook(String notebookId, String newName, String userId) {
        Optional<Notebook> notebookOptional = notebookRepository.findByNotebookIdAndUserId(notebookId, userId);
        if (notebookOptional.isPresent()) {
            Notebook notebook = notebookOptional.get();
            notebook.setName(newName);
            Notebook updatedNotebook = notebookRepository.save(notebook);
            return mapToResponse(updatedNotebook);
        } else {
            throw new RuntimeException("Notebook with ID not found: " + notebookId);
        }
    }

    // Xóa notebook
    public void deleteNotebook(String notebookId, String userId) {
        Optional<Notebook> notebookOptional = notebookRepository.findByNotebookIdAndUserId(notebookId, userId);
        if (notebookOptional.isPresent()) {
            notebookRepository.delete(notebookOptional.get());
        } else {
            throw new RuntimeException("Notebook with ID not found: " + notebookId);
        }
    }

    // Chuyển đổi từ entity sang response
    private NotebookResponse mapToResponse(Notebook notebook) {
        NotebookResponse response = new NotebookResponse();
        response.setNotebookId(notebook.getNotebookId());
        response.setWordCount((notebook.getWords() != null) ? notebook.getWords().size() : 0);
        response.setName(notebook.getName());
        response.setCreatedDate(notebook.getCreatedDate());

        return response;
    }
}