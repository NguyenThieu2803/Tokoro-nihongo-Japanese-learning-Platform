package com.jlp_backend.repository;

import com.jlp_backend.entity.Level;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LevelRepository extends JpaRepository<Level, String> {
    Optional<Level> getLevelByLevelName(String levelName);
}
