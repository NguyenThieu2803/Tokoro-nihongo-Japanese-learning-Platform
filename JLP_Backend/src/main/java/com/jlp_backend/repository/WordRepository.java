package com.jlp_backend.repository;

import com.jlp_backend.entity.Word;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WordRepository extends JpaRepository<Word, String> {
    List<Word> findAllByNotebookNotebookId(String notebookId);
}