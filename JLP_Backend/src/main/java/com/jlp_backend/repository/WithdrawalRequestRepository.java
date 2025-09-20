package com.jlp_backend.repository;

import com.jlp_backend.entity.WithdrawalRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WithdrawalRequestRepository extends JpaRepository<WithdrawalRequest, String> {
    Optional<WithdrawalRequest> findByWithdrawalRequestId(String withdrawalRequestId);

    List<WithdrawalRequest> findAllByUserUserId(String userId);
}