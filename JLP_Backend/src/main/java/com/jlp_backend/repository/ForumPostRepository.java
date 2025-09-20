package com.jlp_backend.repository;

import com.jlp_backend.entity.forum.ForumPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ForumPostRepository extends JpaRepository<ForumPost, Long> {

    @Query("SELECT p FROM ForumPost p WHERE (:category IS NULL OR p.category.id = :category) " +
            "AND (:query IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<ForumPost> findByCategoryAndSearch(String category, String query, Pageable pageable);

    @Query("SELECT p FROM ForumPost p WHERE p.author.userId = :userId")
    List<ForumPost> findByUserId(String userId);

    @Query("SELECT p FROM ForumPost p ORDER BY (p.reactionCount) DESC")
    List<ForumPost> findTopPostsByLikes(Pageable pageable);

    @Query("SELECT c FROM Category c WHERE c.name = :categoryName")
    <T> Optional<T> findCategoryByName(String categoryName);

    List<ForumPost> findByCategoryName(String category);

    List<ForumPost> findByTitle(String title);
    @Query("SELECT p FROM ForumPost p WHERE p.title = :title")
    void cteatePostDemo(String userId);

}