package com.jlp_backend.repository;

import com.jlp_backend.entity.exam.Exam;
import com.jlp_backend.entity.exam.Question;
import com.jlp_backend.entity.exam.QuestionExam;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionExamRepository extends JpaRepository<QuestionExam, String> {
    boolean existsByQuestion(Question question);
    void deleteByExam(Exam exam);
}
