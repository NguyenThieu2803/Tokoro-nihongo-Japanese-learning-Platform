package com.jlp_backend.repository;

import com.jlp_backend.entity.Teacher;
import com.jlp_backend.entity.exam.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamRepository extends JpaRepository<Exam, String> {
    List<Exam> getExamsByTeacher(Teacher teacher);
    void deleteByTeacher(Teacher teacher);
    List<Exam> findAllByTeacherAndDeletedFalse(Teacher teacher);
}
