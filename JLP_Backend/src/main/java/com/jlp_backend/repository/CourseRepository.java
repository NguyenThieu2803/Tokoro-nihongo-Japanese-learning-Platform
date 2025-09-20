package com.jlp_backend.repository;

import com.jlp_backend.entity.Course;
import com.jlp_backend.entity.Teacher;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.awt.print.Pageable;
import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, String> {
    @Query("SELECT AVG(c.price) FROM Course c WHERE c.teacher = :teacher and c.deleted = false")
    Double getAveragePriceByTeacher(@Param("teacher") Teacher teacher);
    List<Course> findByTeacherAndDeletedFalse(Teacher teacher);
//    @Query("SELECT COUNT(c) FROM Course c WHERE c.teacher = :teacher AND NOT EXISTS (SELECT r FROM Room r WHERE r.course = c AND r.learner IS NOT NULL)")
    List<Course> findAllByTeacher(Teacher teacher);
    @Query("""
    SELECT COUNT(c) FROM Course c
    WHERE c.teacher = :teacher
      AND c.deleted = false
      AND NOT EXISTS (
         SELECT r FROM Room r
         WHERE r.course = c AND r.endDate >= CURRENT_DATE
      )
""")
    int countCoursesAvailableByTeacher(@Param("teacher") Teacher teacher);
    // Delete all courses by teacher
    @Modifying
    @Query("""
                DELETE FROM Course c
                WHERE c.teacher = :teacher
            """)
    void deleteByTeacher(@Param("teacher") Teacher teacher);
    // get Course Growth
    @Query(value = "SELECT (COUNT(*) - COUNT(CASE WHEN created_at < CURRENT_DATE - INTERVAL 1 MONTH THEN 1 END)) / NULLIF(COUNT(CASE WHEN created_at < CURRENT_DATE - INTERVAL 1 MONTH THEN 1 END), 0) * 100 FROM course", nativeQuery = true)
    Float getCourseGrowth();
    @Query("""
        SELECT c,
               COUNT(r) as enrollmentCount,
               AVG(f.rating) as avgRating,
               SUM(t.amount) as totalRevenue
        FROM Course c
        LEFT JOIN Room r ON r.course = c
        LEFT JOIN Feedback f ON f.course = c
        LEFT JOIN Transaction t ON t.courseId = c.courseId AND t.status = 'SUCCESS'
        WHERE c.deleted = false
        GROUP BY c
        ORDER BY totalRevenue DESC, enrollmentCount DESC
    """)
    Page<Object[]> findTopCourses(org.springframework.data.domain.Pageable pageable);
}
