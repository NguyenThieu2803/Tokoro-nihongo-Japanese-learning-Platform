package com.jlp_backend.repository;

import com.jlp_backend.entity.Course;
import com.jlp_backend.entity.Learner;
import com.jlp_backend.entity.Room;
import com.jlp_backend.entity.Teacher;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, String> {
    List<Room> findByLearner(Learner learner);
    boolean existsByCourseAndLearnerIsNotNull(Course course);
    List<Room> findByCourseTeacher(Teacher teacher);
    int countBookingsByCourse(Course course);
    List<Room> findByCourse(Course course);
    @Query("""
    SELECT c FROM Course c
    LEFT JOIN Room r ON r.course = c
    WHERE c.teacher = :teacher
      AND c.deleted = false
    GROUP BY c
    HAVING 
        COUNT(r) = 0 
        OR MAX(r.endDate) < CURRENT_DATE
    """)
    List<Course> findUnbookedOrCompletedCoursesByTeacher(@Param("teacher") Teacher teacher);
    @Query(value = """
        SELECT DATE_FORMAT(r.created_date, '%Y-%m') as month,
               COUNT(r.room_id) as newEnrollments,
               COUNT(CASE WHEN r.end_date <= CURRENT_DATE AND r.is_active = false THEN 1 END) as completedEnrollments
        FROM room r
        WHERE r.created_date >= :since
        GROUP BY DATE_FORMAT(r.created_date, '%Y-%m')
        ORDER BY DATE_FORMAT(r.created_date, '%Y-%m')
    """, nativeQuery = true)
    List<Object[]> getEnrollmentActivityByMonth(@Param("since") LocalDateTime since);
}
