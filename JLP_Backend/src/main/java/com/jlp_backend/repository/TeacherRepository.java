package com.jlp_backend.repository;

import com.jlp_backend.entity.Teacher;
import com.jlp_backend.entity.User;
import com.jlp_backend.enums.RequestTeacherStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeacherRepository extends JpaRepository<Teacher, String> {
    Optional<Teacher> findByUser_UserId(String userId);
    Optional<Teacher> findByUser(User user);
    Page<Teacher> findByStatus(RequestTeacherStatus status, Pageable pageable);
    boolean existsByUser_UserIdAndStatus(String userId, RequestTeacherStatus status);
    List<Teacher> findAllByStatus(RequestTeacherStatus status);
    // get Teacher Growth
    @Query(value = "SELECT (COUNT(*) - COUNT(CASE WHEN created_at < CURRENT_DATE - INTERVAL 1 MONTH THEN 1 END)) / NULLIF(COUNT(CASE WHEN created_at < CURRENT_DATE - INTERVAL 1 MONTH THEN 1 END), 0) * 100 FROM teacher", nativeQuery = true)
    Float getTeacherGrowth();
    @Query("""
        SELECT t, 
               COUNT(DISTINCT c) as courseCount,
               AVG(f.rating) as avgRating,
               SUM(tr.amount) as totalRevenue,
               COUNT(DISTINCT r.learner) as studentCount
        FROM Teacher t
        LEFT JOIN Course c ON c.teacher = t
        LEFT JOIN Room r ON r.course = c
        LEFT JOIN Feedback f ON f.teacher = t
        LEFT JOIN Transaction tr ON tr.courseId = c.courseId AND tr.status = 'SUCCESS'
        GROUP BY t
        ORDER BY totalRevenue DESC, courseCount DESC
    """)
    Page<Object[]> findTopTeachers(Pageable pageable);
}
