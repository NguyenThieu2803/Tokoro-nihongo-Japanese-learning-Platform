package com.jlp_backend.repository;

import com.jlp_backend.entity.Wallet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface WalletRepository extends JpaRepository<Wallet, String> {
    Optional<Wallet> findByUserUserId(String userId);

    void deleteByUserUserId(String userId);
}