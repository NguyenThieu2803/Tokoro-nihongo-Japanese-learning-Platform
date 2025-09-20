package com.jlp_backend.repository;

import com.jlp_backend.entity.Course;
import com.jlp_backend.entity.Feedback;
import com.jlp_backend.entity.Learner;
import com.jlp_backend.entity.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FeedbackRepository extends JpaRepository<Feedback, String> {
    @Query("SELECT COALESCE(AVG(f.rating), 0.0) FROM Feedback f WHERE f.teacher = :teacher")
    Double getAverageRatingByTeacher(@Param("teacher") Teacher teacher);

    @Query("SELECT COALESCE(AVG(f.rating), 0.0) FROM Feedback f WHERE f.course = :course")
    Double getAverageRatingByCourse(@Param("course") Course course);

    List<Feedback> findByTeacher(Teacher teacher);

    List<Feedback> findByLearner(Learner learner);

    List<Feedback> findByCourse(Course course);

    void deleteByTeacher(Teacher teacher);
}
