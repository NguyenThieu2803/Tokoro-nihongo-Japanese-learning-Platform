package com.jlp_backend.service;

import com.jlp_backend.dto.request.WordRequest;
import com.jlp_backend.dto.response.WordResponse;
import com.jlp_backend.entity.Notebook;
import com.jlp_backend.entity.Word;
import com.jlp_backend.repository.NotebookRepository;
import com.jlp_backend.repository.WordRepository;
import lombok.RequiredArgsConstructor;
import org.jetbrains.annotations.NotNull;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class WordService {
    private final WordRepository wordRepository;
    private final NotebookRepository notebookRepository;

    // Get all word by notebookID
    public List<Word> getAllWordByNotebookId(String notebookId) {
        Optional<Notebook> notebookOptional = notebookRepository.findById(notebookId);
        if (notebookOptional.isEmpty()) {
            throw new IllegalArgumentException("Notebook with ID not found: " + notebookId);
        }
        return wordRepository.findAllByNotebookNotebookId(notebookId);
    }

    // Get word by wordId
    public WordResponse getWordById(String wordId) {
        Optional<Word> wordOptional = wordRepository.findById(wordId);
        if (wordOptional.isEmpty()) {
            throw new IllegalArgumentException("Word with ID not found: " + wordId);
        }
        return WordResponse.fromEntity(wordOptional.get());
    }

    // Import File excel
    public List<Word> importFileExcel(String notebookId, List<WordRequest> wordRequests) {
        Optional<Notebook> notebookOptional = notebookRepository.findById(notebookId);
        if (notebookOptional.isEmpty()) {
            throw new IllegalArgumentException("Notebook with ID not found: " + notebookId);
        }

        List<Word> words = wordRequests.stream()
                .map(wordRequest -> getWord(wordRequest, notebookOptional))
                .toList();
        return wordRepository.saveAll(words);
    }

    // Create word
    public WordResponse createWord(String notebookId, WordRequest wordRequest) {
        Optional<Notebook> notebookOptional = notebookRepository.findById(notebookId);
        if (notebookOptional.isEmpty()) {
            throw new IllegalArgumentException("Notebook with ID not found: " + notebookId);
        }

        Word word = getWord(wordRequest, notebookOptional);
        Word savedWord = wordRepository.save(word);
        return WordResponse.fromEntity(savedWord);
    }

    private static @NotNull Word getWord(WordRequest wordRequest, Optional<Notebook> notebookOptional) {
        Notebook notebook = notebookOptional.get();
        Word word = new Word();
        word.setWordName(wordRequest.getWordName());
        word.setWordMeaning(wordRequest.getWordMeaning());
        word.setWordNote(wordRequest.getWordNote());
        try {
            word.setWordType(wordRequest.getWordType());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Word type Invalid: " + wordRequest.getWordType());
        }
        word.setNotebook(notebook);
        return word;
    }

    // Update word
    public WordResponse updateWord(String wordId, WordRequest wordRequest) {
        Optional<Word> wordOptional = wordRepository.findById(wordId);
        if (wordOptional.isEmpty()) {
            throw new IllegalArgumentException("Word with ID not found: " + wordId);
        }

        Word word = wordOptional.get();

        // Kiểm tra từng giá trị, nếu không null mới cập nhật
        if (wordRequest.getWordName() != null) {
            word.setWordName(wordRequest.getWordName());
        }
        if (wordRequest.getWordMeaning() != null) {
            word.setWordMeaning(wordRequest.getWordMeaning());
        }
        if (wordRequest.getWordNote() != null) {
            word.setWordNote(wordRequest.getWordNote());
        }
        if (wordRequest.getWordType() != null) {
            try {
                word.setWordType(wordRequest.getWordType());
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Word type Invalid: " + wordRequest.getWordType());
            }
        }

        Word savedWord = wordRepository.save(word);
        return WordResponse.fromEntity(savedWord);
    }

    // Delete word
    public void deleteWord(String wordId) {
        Optional<Word> wordOptional = wordRepository.findById(wordId);
        if (wordOptional.isEmpty()) {
            throw new IllegalArgumentException("Word with ID not found: " + wordId);
        }
        wordRepository.deleteById(wordId);
    }
}