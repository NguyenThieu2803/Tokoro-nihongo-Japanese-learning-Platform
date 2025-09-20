package com.jlp_backend.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.jlp_backend.dto.CategoryDto;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.CommentsByPostResponse;
import com.jlp_backend.dto.response.ShowPostResponse;
import com.jlp_backend.entity.User;
import com.jlp_backend.entity.forum.Comment;
import com.jlp_backend.entity.forum.ForumPost;
import com.jlp_backend.entity.forum.Reaction;
import com.jlp_backend.entity.forum.ReactionId;
import com.jlp_backend.event.CommentCreatedEvent;
import com.jlp_backend.event.ReactionCreatedEvent;
import com.jlp_backend.event.ReplyCreatedEvent;
import com.jlp_backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ForumPostService {


    @Autowired
    private ApplicationEventPublisher eventPublisher;
    private final ForumPostRepository forumPostRepository;
    private final Cloudinary cloudinary;
    private final CommentRepository commentRepository;
    private final CategoryRepository categoryRepository;
    private final ReactionRepository reactionRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    // Tạo bài viết
    public ForumPost createPost(ForumPost post, String userId, MultipartFile imageFile) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        post.setAuthor(user);

        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                Map<String, Object> uploadResult = cloudinary.uploader().upload(imageFile.getBytes(), ObjectUtils.emptyMap());
                String imageUrl = (String) uploadResult.get("secure_url");
                post.setImageUrl(imageUrl);
            } catch (IOException e) {
                throw new IllegalArgumentException("Lỗi khi tải lên hình ảnh: " + e.getMessage());
            }
        }

        return forumPostRepository.save(post);
    }

    // Hiển thị tất cả bài viết
    public Page<ShowPostResponse> getAllPosts(int page, int size, String categoryId, String query) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
            Page<ForumPost> postPage;

            if (categoryId != null && !categoryId.isEmpty()) {
                postPage = forumPostRepository.findByCategoryAndSearch(categoryId, query, pageable);
            } else {
                postPage = forumPostRepository.findByCategoryAndSearch(null, query, pageable);
            }
            return postPage.map(post -> new ShowPostResponse(
                    post.getId(),
                    post.getTitle(),
                    post.getContent(),
                    post.getImageUrl(),
                    post.getCategory().getName(),
                    post.getAuthor().getFullName(),
                    post.getCreatedAt().toString(),
                    post.getReactionCount(),
                    post.getCommentCount(),
                    post.getAuthor().getAvatarUrl()
            ));

        } catch (Exception e) {
            throw new IllegalArgumentException("Lỗi khi lấy bài viết: " + e.getMessage());
        }
    }

    // Bài viết của tôi
    public List<ShowPostResponse> getUserPosts(String userId) {
        try {
            List<ForumPost> posts = forumPostRepository.findByUserId(userId);
            return posts.stream()
                    .map(post -> new ShowPostResponse(
                            post.getId(),
                            post.getTitle(),
                            post.getContent(),
                            post.getImageUrl(),
                            post.getCategory().getName(),
                            post.getAuthor().getFullName(),
                            post.getCreatedAt().toString(),
                            post.getReactionCount(),
                            post.getCommentCount(),
                            post.getAuthor().getAvatarUrl()
                    ))
                    .collect(Collectors.toList());
        } catch (Exception e) {
            throw new IllegalArgumentException("Lỗi khi lấy bài viết: " + e.getMessage());
        }
    }

    // Cập nhật bài viết
    public ForumPost updatePost(Long id, ForumPost postDetails, MultipartFile imageFile) {
        ForumPost post = forumPostRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));

        post.setTitle(postDetails.getTitle());
        post.setContent(postDetails.getContent());
        post.setCategory(postDetails.getCategory());

        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                Map<String, Object> uploadResult = cloudinary.uploader().upload(imageFile.getBytes(), ObjectUtils.emptyMap());
                String imageUrl = (String) uploadResult.get("secure_url");
                post.setImageUrl(imageUrl);
            } catch (IOException e) {
                throw new IllegalArgumentException("Lỗi khi tải lên hình ảnh: " + e.getMessage());
            }
        }
        else{
            post.setImageUrl((null));

        }

        return forumPostRepository.save(post);
    }

    // Bài viết nổi bật
    public List<ShowPostResponse> getTopPosts() {
        try {
            Pageable pageable = PageRequest.of(0, 5);
            List<ForumPost> posts = forumPostRepository.findTopPostsByLikes(pageable);
            return posts.stream()
                    .map(post -> new ShowPostResponse(
                            post.getId(),
                            post.getTitle(),
                            post.getContent(),
                            post.getImageUrl(),
                            post.getCategory().getName(),
                            post.getAuthor().getFullName(),
                            post.getCreatedAt().toString(),
                            post.getReactionCount(),
                            post.getCommentCount(),
                            post.getAuthor().getAvatarUrl()
                    ))
                    .collect(Collectors.toList());
        } catch (Exception e) {
            throw new IllegalArgumentException("Lỗi khi lấy bài viết nổi bật: " + e.getMessage());
        }
    }

    // Xóa bài viết
    public void deletePost(Long id) {
        ForumPost post = forumPostRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));
        forumPostRepository.delete(post);
    }

    // Thích bài viết
    public void addReaction(Long id, String userId) {
        ForumPost post = forumPostRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        Reaction reaction = Reaction.builder()
                .id(ReactionId.builder().user(user.getUserId()).post(post.getId()).build())
                .user(user)
                .post(post)
                .build();

        post.getReactions().add(reaction);
        post.setReactionCount(post.getReactions().size());
        eventPublisher.publishEvent(new ReactionCreatedEvent(this, user, post.getAuthor(), post));
        forumPostRepository.save(post);
    }

    // Thêm bình luận
    public Comment addComment(Long postId, String userId, String content) {
        ForumPost post = forumPostRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        Comment comment = new Comment();
        comment.setContent(content);
        comment.setUser(user);
        comment.setPost(post);

        post.getComments().add(comment);
        post.setCommentCount(post.getComments().size());

        // Lưu bình luận
        Comment savedComment = commentRepository.save(comment);
        forumPostRepository.save(post);

        // Tạo CommentsByPostResponse để gửi qua WebSocket
        String authorName = user.getFirstName() != null && user.getLastName() != null
                ? user.getFirstName() + " " + user.getLastName()
                : "Anonymous";
        String avatarUrl = user.getAvatarUrl();
        CommentsByPostResponse commentResponse = new CommentsByPostResponse(
                savedComment.getId(),
                savedComment.getContent(),
                savedComment.getCreatedAt().toString(),
                savedComment.getUser().getUserId(),
                savedComment.getPost().getId(),
                avatarUrl,
                authorName,
                null, // Bình luận cha không có trả lời ngay khi tạo
                null  // Bình luận cha không có parentCommentId
        );

        // Thêm mã debug: Log chi tiết trước khi gửi thông báo
        System.out.println("Chuẩn bị gửi thông báo bình luận:");
        System.out.println("Đích đến: /topic/post/" + postId + "/comments");
        System.out.println("ID bình luận: " + savedComment.getId());
        System.out.println("Nội dung: " + savedComment.getContent());
        System.out.println("ID người dùng: " + userId);
        System.out.println("Tên tác giả: " + authorName);
        System.out.println("URL ảnh đại diện: " + avatarUrl);
        System.out.println("Phản hồi bình luận đầy đủ: " + commentResponse);

        // Gửi thông báo thời gian thực
        messagingTemplate.convertAndSend(
                "/topic/post/" + postId + "/comments",
                new ApiResponse<>(true, "Add new cmt", commentResponse)
        );

        eventPublisher.publishEvent(new CommentCreatedEvent(this,user,post.getAuthor(),post, savedComment.getContent()));
        return savedComment;
    }

    // Xóa bình luận
    public void deleteComment(Long postId, Long commentId) {
        ForumPost post = forumPostRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));

        Comment comment = post.getComments().stream()
                .filter(cmt -> cmt.getId().equals(commentId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bình luận"));

        post.getComments().remove(comment);
        post.setCommentCount(post.getComments().size());

        forumPostRepository.save(post);
    }

    // Cập nhật bình luận
    public Comment updateComment(Long postId, Long commentId, String content) {
        ForumPost post = forumPostRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));

        Comment comment = post.getComments().stream()
                .filter(cmt -> cmt.getId().equals(commentId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bình luận"));

        comment.setContent(content);
        commentRepository.save(comment); // Lưu bình luận đã cập nhật
        return comment;
    }
    // Trả lời bình luận
    public Comment addReply(Long postId, Long parentCommentId, String userId, String content) {
        ForumPost post = forumPostRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));
        Comment parentComment = commentRepository.findById(parentCommentId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bình luận cha"));

        Comment reply = new Comment();
        reply.setContent(content);
        reply.setUser(user);
        reply.setPost(post);
        reply.setParentComment(parentComment);
        parentComment.getReplies().add(reply);
        post.setCommentCount(post.getComments().size() + 1);

        // Lưu trả lời
        Comment savedReply = commentRepository.save(reply);

        // Tạo CommentsByPostResponse cho trả lời, bao gồm parentCommentId
        String authorName = user.getFirstName() != null && user.getLastName() != null
                ? user.getFirstName() + " " + user.getLastName()
                : "Anonymous";
        String avatarUrl = user.getAvatarUrl();
        CommentsByPostResponse replyResponse = new CommentsByPostResponse(
                savedReply.getId(),
                savedReply.getContent(),
                savedReply.getCreatedAt().toString(),
                savedReply.getUser().getUserId(),
                savedReply.getPost().getId(),
                avatarUrl,
                authorName,
                null, // Trả lời không có trả lời con
                parentCommentId // Thêm parentCommentId
        );

        // Gửi thông báo thời gian thực
        messagingTemplate.convertAndSend(
                "/topic/post/" + postId + "/comments",
                new ApiResponse<>(true, "Trả lời mới được thêm", replyResponse)
        );

        eventPublisher.publishEvent(new ReplyCreatedEvent(
                this,
                user,                       // author (person creating the reply)
                parentComment.getUser(),    // recipient (author of the parent comment)
                post,                       // post
                parentComment,              // parent comment
                content                     // reply content (use the input parameter, not parent content)
        ));
        return savedReply;
    }

    // Lấy bình luận
    public List<CommentsByPostResponse> getComments(Long postId) {
        List<Comment> comments = commentRepository.findByPostIdAndParentCommentIsNull(postId);
        return comments.stream()
                .map(comment -> {
                    String author = comment.getUser() != null
                            ? (comment.getUser().getFirstName() != null && comment.getUser().getLastName() != null
                            ? comment.getUser().getFirstName() + " " + comment.getUser().getLastName()
                            : "Anonymous")
                            : "Anonymous";
                    String avatarUrl = comment.getUser() != null ? comment.getUser().getAvatar() : null;

                    return new CommentsByPostResponse(
                            comment.getId(),
                            comment.getContent(),
                            comment.getCreatedAt().toString(),
                            comment.getUserId(),
                            comment.getPost().getId(),
                            avatarUrl,
                            author,
                            comment.getReplies().stream()
                                    .map(reply -> {
                                        String replyAuthor = reply.getUser() != null
                                                ? (reply.getUser().getFirstName() != null && reply.getUser().getLastName() != null
                                                ? reply.getUser().getFirstName() + " " + reply.getUser().getLastName()
                                                : "Anonymous")
                                                : "Anonymous";
                                        String replyAvatarUrl = reply.getUser() != null ? reply.getUser().getAvatar() : null;

                                        return new CommentsByPostResponse(
                                                reply.getId(),
                                                reply.getContent(),
                                                reply.getCreatedAt().toString(),
                                                reply.getUserId(),
                                                reply.getPost().getId(),
                                                replyAvatarUrl,
                                                replyAuthor,
                                                null, // Trả lời của trả lời là null
                                                reply.getParentComment() != null ? reply.getParentComment().getId() : null
                                        );
                                    }).toList(),
                            null // Bình luận cha không có parentCommentId
                    );
                })
                .toList();
    }

    // Bỏ thích bài viết
    public void removeReaction(Long id, String userId) {
        ForumPost post = forumPostRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        Reaction reaction = post.getReactions().stream()
                .filter(re -> re.getUser().getUserId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phản ứng"));
        post.getReactions().remove(reaction);
        post.setReactionCount(post.getReactions().size());

        forumPostRepository.save(post);
    }

    // Tìm danh mục theo tên
    public <T> Optional<T> findCategoryByName(String categoryName) {
        return forumPostRepository.findCategoryByName(categoryName);
    }

    // Lấy bài viết theo ID
    public ShowPostResponse getPostById(Long id) {
        ForumPost post = forumPostRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));

        return new ShowPostResponse(
                post.getId(),
                post.getTitle(),
                post.getContent(),
                post.getImageUrl(),
                post.getCategory().getName(),
                post.getAuthor().getFullName(),
                post.getCreatedAt().toString(),
                post.getReactionCount(),
                post.getCommentCount(),
                post.getAuthor().getAvatarUrl()
        );
    }

    // Lấy bài viết theo danh mục và phân trang
    public List<ShowPostResponse> getPostByCategory(String category) {
        List<ForumPost> posts = forumPostRepository.findByCategoryName(category);
        return posts.stream()
                .map(post -> new ShowPostResponse(
                        post.getId(),
                        post.getTitle(),
                        post.getContent(),
                        post.getImageUrl(),
                        post.getCategory().getName(),
                        post.getAuthor().getFullName(),
                        post.getCreatedAt().toString(),
                        post.getReactionCount(),
                        post.getCommentCount(),
                        post.getAuthor().getAvatarUrl()
                ))
                .collect(Collectors.toList());
    }

    // Lấy bài viết theo tiêu đề (like%)
    public List<ShowPostResponse> getPostByTitle(String title) {
        List<ForumPost> posts = forumPostRepository.findByTitle(title);
        return posts.stream()
                .map(post -> new ShowPostResponse(
                        post.getId(),
                        post.getTitle(),
                        post.getContent(),
                        post.getImageUrl(),
                        post.getCategory().getName(),
                        post.getAuthor().getFullName(),
                        post.getCreatedAt().toString(),
                        post.getReactionCount(),
                        post.getCommentCount(),
                        post.getAuthor().getAvatarUrl()
                ))
                .collect(Collectors.toList());
    }

    // Lấy tất cả danh mục
    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(category -> new CategoryDto(category.getId(), category.getName(), category.getDescription()))
                .toList();
    }

    // Lấy tất cả bài viết mà người dùng đã thích, trả về danh sách ID bài viết
    public List<Long> getPostByUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));
        List<ForumPost> posts = reactionRepository.findPostByUser(user);
        return posts.stream()
                .map(ForumPost::getId)
                .toList();
    }

    public int existsParentComment(Long commentId) {
        return commentRepository.existsParentComment(commentId);
    }
}