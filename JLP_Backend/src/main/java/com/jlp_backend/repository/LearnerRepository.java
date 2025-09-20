package com.jlp_backend.repository;

import com.jlp_backend.entity.Learner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface LearnerRepository extends JpaRepository<Learner, String> {
    Optional<Learner> findByUser_UserId(String userUserId);

    @Modifying
    @Transactional
    @Query(value = "DELETE FROM learner WHERE user_id = :userId", nativeQuery = true)
    Optional<Integer> deleteLearnerByUserUserId(String userId);

    @Modifying
    @Transactional
    @Query(value = "UPDATE user SET status = false WHERE user_id = :userId", nativeQuery = true)
    Optional<Integer> lockLearner(String userId);

    @Modifying
    @Transactional
    @Query(value = "UPDATE user SET status = true WHERE user_id = :userId", nativeQuery = true)
    Optional<Integer> unlockLearner(String userId);

    @Modifying
    @Transactional
    void deleteByUser_UserId(String userId);
}


