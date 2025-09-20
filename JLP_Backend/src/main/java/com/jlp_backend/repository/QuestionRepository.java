package com.jlp_backend.repository;

import com.jlp_backend.dto.StatsDto;
import com.jlp_backend.entity.Teacher;
import com.jlp_backend.entity.exam.Question;
import com.jlp_backend.enums.examEnums.QuestionType;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, String> {
    @Query(value = """
                SELECT * FROM question 
                WHERE question_type = :questionType 
                AND level_id = :level 
                ORDER BY RAND()
                LIMIT :limit
            """, nativeQuery = true)
    List<Question> findRandomQuestionsByTypeAndLevel(
            @Param("questionType") String questionType,
            @Param("level") String level,
            @Param("limit") int limit
    );
    @Query("SELECT COUNT(q) FROM Question q WHERE q.questionType = :type AND q.level.levelId = :levelId")
    int countByTypeAndLevel(@Param("type") QuestionType type, @Param("levelId") String levelId);
    @Query("""
                SELECT new com.jlp_backend.dto.StatsDto(
                    COUNT(CASE WHEN q.level.levelName = 'N5' THEN 1 END),
                    COUNT(CASE WHEN q.level.levelName = 'N4' THEN 1 END),
                    COUNT(CASE WHEN q.level.levelName = 'N3' THEN 1 END),
                    COUNT(CASE WHEN q.level.levelName = 'N2' THEN 1 END),
                    COUNT(CASE WHEN q.level.levelName = 'N1' THEN 1 END)
                )
                FROM Question q
                WHERE q.questionType = :type AND q.teacher = :teacher
            """)
    StatsDto getStatsByType(@Param("type") QuestionType type, @Param("teacher") Teacher teacher);
    void deleteByTeacher(Teacher teacher);
    List<Question> findAllByTeacherAndDeletedFalse(Teacher teacher);
}
