package com.jlp_backend.repository;

import com.jlp_backend.entity.Learner;
import com.jlp_backend.entity.exam.SubmissionDetail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SubmissionDetailRepository extends JpaRepository<SubmissionDetail, Long> {
    List<SubmissionDetail> findBySubmission_Learner(Learner learner);
}
