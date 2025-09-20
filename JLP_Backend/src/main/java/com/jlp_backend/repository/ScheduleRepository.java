package com.jlp_backend.repository;

import com.jlp_backend.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ScheduleRepository extends JpaRepository<Schedule, String> {
    @Query("""
    SELECT s FROM Schedule s
    WHERE s.room.course.teacher = :teacher
    AND EXISTS (
        SELECT r FROM Room r
        WHERE r.course = s.room.course
    )
""")
    List<Schedule> findActiveSchedulesByTeacher(Teacher teacher);

    List<Schedule> findByRoomLearner(Learner learner);
    List<Schedule> findByRoom(Room room);

    @Query("SELECT s FROM Schedule s WHERE s.startTime BETWEEN :start AND :end")
    List<Schedule> findSchedulesStartingSoon(LocalDateTime start, LocalDateTime end);
}
