package com.jlp_backend.repository;

import com.jlp_backend.entity.User;
import com.jlp_backend.entity.forum.ForumPost;
import com.jlp_backend.entity.forum.Reaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReactionRepository extends JpaRepository<Reaction, Long> {

    boolean existsByUserAndPostId(User user, Long postId);

//   trả về list các bài viết đã được user đó like tên findPostByUser
    @Query("SELECT r.post FROM Reaction r WHERE r.user = :user")
    List<ForumPost> findPostByUser(User user);
}