package com.jlp_backend.repository;

import com.jlp_backend.entity.WithdrawalPercentage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WithdrawalPercentageRepository extends JpaRepository<WithdrawalPercentage, String> {
        Optional<WithdrawalPercentage> findByRole(String role);
}