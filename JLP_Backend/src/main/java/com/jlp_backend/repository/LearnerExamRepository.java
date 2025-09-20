package com.jlp_backend.repository;


import com.jlp_backend.entity.Learner;
import com.jlp_backend.entity.Room;
import com.jlp_backend.entity.exam.Exam;
import com.jlp_backend.entity.exam.LearnerExam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LearnerExamRepository extends JpaRepository<LearnerExam, String> {
    List<LearnerExam> findByLearner(Learner learner);
    Optional<LearnerExam> findByLearnerAndExam(Learner learner, Exam exam);
    List<LearnerExam> findByExamAndLearner(Exam exam, Learner learner);
    boolean existsByExam(Exam exam);
    List<LearnerExam> findByLearnerAndRoom(Learner learner, Room room);
}
