package com.jlp_backend.repository;

import com.jlp_backend.entity.forum.Comment;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    //   get name user create comment
    @Query("SELECT c FROM Comment c JOIN FETCH c.user WHERE c.post.id = :postId AND c.parentComment IS NULL")
    List<Comment> findByPostIdAndParentCommentIsNull(@Param("postId") Long postId);
    @Query(value = "SELECT CASE WHEN COUNT(*) > 0 THEN 1 ELSE 0 END " +
            "FROM comments c WHERE c.id = :commentId AND c.parent_comment_id IS NULL",
            nativeQuery = true)
    int existsParentComment(@Param("commentId") Long commentId);

}