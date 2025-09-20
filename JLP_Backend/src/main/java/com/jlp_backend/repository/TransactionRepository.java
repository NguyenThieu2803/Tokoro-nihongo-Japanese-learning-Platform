package com.jlp_backend.repository;

import com.jlp_backend.entity.Transaction;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, String> {
//    find By Payment LinkId
    Optional<Transaction> findByPaymentLinkId(String paymentLinkId);
//    show all transaction
    @Query("SELECT t FROM Transaction t")
    List<Transaction> findAllTransaction();
//    show all transaction by userId
    List<Transaction> findAllTransactionByUser_UserId(String userId);

    // Get total revenue
    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.status = 'SUCCESS'")
    Long getTotalRevenue();

    // Get revenue growth
    @Query(value = "SELECT (SUM(amount) - SUM(CASE WHEN created_at < CURRENT_DATE - INTERVAL 1 MONTH THEN amount ELSE 0 END)) / NULLIF(SUM(CASE WHEN created_at < CURRENT_DATE - INTERVAL 1 MONTH THEN amount ELSE 0 END), 0) * 100 FROM transaction WHERE status = 'SUCCESS'", nativeQuery = true)
    Float getRevenueGrowth();
    @Query("SELECT t FROM Transaction t ORDER BY t.createdAt DESC")
    Page<Transaction> findRecentTransactions(Pageable pageable);

    @Query(value = """
        SELECT DATE_FORMAT(t.created_at, '%Y-%m') as month,
               CAST(SUM(t.amount) AS SIGNED) as revenue
        FROM transaction t
        WHERE t.status = 'SUCCESS' AND t.created_at >= :since
        GROUP BY DATE_FORMAT(t.created_at, '%Y-%m')
        ORDER BY DATE_FORMAT(t.created_at, '%Y-%m')
    """, nativeQuery = true)
    List<Object[]> getRevenueByMonth(@Param("since") LocalDateTime since);
}
