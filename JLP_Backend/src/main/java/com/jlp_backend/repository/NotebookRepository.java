package com.jlp_backend.repository;

import com.jlp_backend.entity.Notebook;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotebookRepository extends JpaRepository<Notebook, String> {
    List<Notebook> findByUserId(String userId);

    Optional<Notebook> findByNotebookIdAndUserId(String notebookId, String userId);
}

