package com.jlp_backend.repository;

import com.jlp_backend.entity.Learner;
import com.jlp_backend.entity.exam.Exam;
import com.jlp_backend.entity.exam.LearnerExam;
import com.jlp_backend.entity.exam.Submission;
import com.jlp_backend.enums.examEnums.SubmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, String> {
    @Query("SELECT COUNT(s) > 0 FROM Submission s WHERE s.exam = :exam")
    boolean existsByExam(@Param("exam") Exam exam);
    @Query("SELECT COUNT(s) > 0 FROM Submission s WHERE s.learner = :#{#learnerExam.learner} AND s.exam = :#{#learnerExam.exam}")
    boolean existsByLearnerExam(@Param("learnerExam") LearnerExam learnerExam);
    Optional<Submission> findByExamAndLearner(Exam exam, Learner learner);
    List<Submission> findSubmissionByLearnerAndExam(Learner learner, Exam exam);
    Optional<Submission> findByExamAndLearnerAndStatus(Exam exam, Learner learner, SubmissionStatus submissionStatus);
    List<Submission> findByLearner(Learner learner);
    List<Submission> findByLearnerAndStatus(Learner learner, SubmissionStatus status);
}