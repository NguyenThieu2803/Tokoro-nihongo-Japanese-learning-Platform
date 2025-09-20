package com.jlp_backend.repository;

import com.jlp_backend.entity.User;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
    @EntityGraph(attributePaths = "roles")
    Optional<User> findByEmail(String email);
    Optional<User> findByUserId(String userId);
    // get User Growth
    @Query(value = "SELECT (COUNT(*) - COUNT(CASE WHEN created_at < CURRENT_DATE - INTERVAL 1 MONTH THEN 1 END)) / NULLIF(COUNT(CASE WHEN created_at < CURRENT_DATE - INTERVAL 1 MONTH THEN 1 END), 0) * 100 FROM `user`", nativeQuery = true)
    Float getUserGrowth();
    @Query(value = """
        SELECT DATE_FORMAT(u.created_at, '%Y-%m') as month,
               COUNT(u.user_id) as newUsers,
               COUNT(DISTINCT t.user_id) as activeUsers
        FROM user u
        LEFT JOIN transaction t ON t.user_id = u.user_id AND t.created_at >= :since
        WHERE u.created_at IS NOT NULL AND (u.created_at >= :since OR t.created_at >= :since)
        GROUP BY DATE_FORMAT(u.created_at, '%Y-%m')
        ORDER BY DATE_FORMAT(u.created_at, '%Y-%m')
    """, nativeQuery = true)
    List<Object[]> getUserActivityByMonth(@Param("since") LocalDateTime since);
}
