package com.jlp_backend.controller;

import com.jlp_backend.dto.TypingDTO;
import com.jlp_backend.dto.request.MyPostRequest;
import com.jlp_backend.dto.response.*;
import com.jlp_backend.entity.forum.Category;
import com.jlp_backend.entity.forum.Comment;
import com.jlp_backend.entity.forum.ForumPost;
import com.jlp_backend.repository.CategoryRepository;
import com.jlp_backend.service.ForumPostService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/forum")
@RequiredArgsConstructor
public class ForumPostController {
    private final ForumPostService forumPostService;
    private final CategoryRepository categoryRepository;
    private final SimpMessagingTemplate messagingTemplate;

    // Tạo bài viết
    @PostMapping("/create-post")
    public ResponseEntity<ApiResponse<ShowPostResponse>> createPost(
            @RequestParam String userId,
            @RequestParam String title,
            @RequestParam String content,
            @RequestParam(required = false) MultipartFile imageFile,
            @RequestParam(required = false) String categoryName,
            HttpServletRequest httpServletRequest) throws IOException {
        httpServletRequest.getAttribute("userId");

        Category category = categoryRepository.findByName(categoryName);
        if (category == null) {
            category = categoryRepository.findByName("Chưa phân loại");
        }

        ForumPost post = new ForumPost();
        post.setTitle(title);
        post.setContent(content);
        post.setCategory(category);

        ForumPost savedPost = forumPostService.createPost(post, userId, imageFile);
        ShowPostResponse postResponse = new ShowPostResponse(
                savedPost.getId(),
                savedPost.getTitle(),
                savedPost.getContent(),
                savedPost.getImageUrl(),
                savedPost.getCategory().getName(),
                savedPost.getAuthor().getFullName(),
                savedPost.getCreatedAt().toString(),
                savedPost.getReactionCount(),
                savedPost.getCommentCount(),
                savedPost.getAuthor().getAvatarUrl()
        );
        Map<String, Object> message = new HashMap<>();
        message.put("message", "Bài viết mới được tạo");
        message.put("data", postResponse);
        messagingTemplate.convertAndSend("/topic/posts", message);
        return ResponseEntity.ok(new ApiResponse<>(true, "Tạo bài viết thành công!", postResponse));
    }

    // Hiển thị tất cả bài viết
    @GetMapping("/posts")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAllPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "1000") int size,
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String query) {

        Page<ShowPostResponse> postPage = forumPostService.getAllPosts(page, size, categoryId, query);

        Map<String, Object> response = new HashMap<>();
        response.put("posts", postPage.getContent());
        response.put("currentPage", postPage.getNumber());
        response.put("totalItems", postPage.getTotalElements());
        response.put("totalPages", postPage.getTotalPages());

        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy danh sách bài viết thành công", response));
    }

    // Lấy bài viết của tôi
    @PostMapping("/my-posts")
    public ResponseEntity<ApiResponse<List<ShowPostResponse>>> getUserPosts(
            @RequestBody MyPostRequest myPostRequest, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        String userId = myPostRequest.getUserId();
        List<ShowPostResponse> posts = forumPostService.getUserPosts(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy danh sách bài viết của bạn thành công", posts));
    }

    // Lấy bài viết nổi bật
    @GetMapping("/top-posts")
    public ResponseEntity<ApiResponse<List<ShowPostResponse>>> getTopPosts() {
        List<ShowPostResponse> posts = forumPostService.getTopPosts();
        return ResponseEntity.ok(new ApiResponse<>(true, "5 bài viết nhiều lượt thích nhất", posts));
    }

    // Cập nhật bài viết
    @PutMapping("/posts/{id}")
    public ResponseEntity<ApiResponse<Void>> updatePost(
            @PathVariable Long id,
            @RequestParam String title,
            @RequestParam String content,
            @RequestParam(required = false) MultipartFile imageFile,
            @RequestParam(required = false) String category,
            HttpServletRequest httpServletRequest) throws IOException {
        httpServletRequest.getAttribute("userId");
        ForumPost postDetails = new ForumPost();
        postDetails.setTitle(title);
        postDetails.setContent(content);
        if(category == null || category.isEmpty()) {
            postDetails.setCategory(categoryRepository.findByName("Chưa phân loại"));
        } else {
            postDetails.setCategory(categoryRepository.findByName(category));
        }
        ForumPost postUpdated =  forumPostService.updatePost(id, postDetails, imageFile);
        ShowPostResponse postResponse = new ShowPostResponse(
                postUpdated.getId(),
                postUpdated.getTitle(),
                postUpdated.getContent(),
                postUpdated.getImageUrl(),
                postUpdated.getCategory().getName(),
                postUpdated.getAuthor().getFullName(),
                postUpdated.getCreatedAt().toString(),
                postUpdated.getReactionCount(),
                postUpdated.getCommentCount(),
                postUpdated.getAuthor().getAvatarUrl()
        );
//        tạo mess web socket
        Map<String, Object> message = new HashMap<>();
        message.put("message", "Bài viết đã được cập nhật");
        message.put("data", postResponse);
        messagingTemplate.convertAndSend("/topic/posts", message);
        return ResponseEntity.ok(new ApiResponse<>(true, "Cập nhật bài viết thành công!", null));
    }

    // Xóa bài viết
    @DeleteMapping("/posts/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePost(@PathVariable Long id, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        forumPostService.deletePost(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Xóa bài viết thành công!", null));
    }

    // Hiển thị bài viết theo ID
    @GetMapping("/posts/{id}")
    public ResponseEntity<ApiResponse<ShowPostResponse>> getPostById(@PathVariable Long id) {
        ShowPostResponse post = forumPostService.getPostById(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy bài viết thành công", post));
    }

    // Tìm kiếm bài viết theo danh mục
    @GetMapping("/posts/category/{category}")
    public ResponseEntity<ApiResponse<List<ShowPostResponse>>> getPostByCategory(@PathVariable String category) {
        List<ShowPostResponse> posts = forumPostService.getPostByCategory(category);
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy danh sách bài viết theo danh mục thành công", posts));
    }

    // Lấy bài viết theo tiêu đề
    @GetMapping("/posts/title/{title}")
    public ResponseEntity<ApiResponse<List<ShowPostResponse>>> getPostByTitle(@PathVariable String title) {
        List<ShowPostResponse> posts = forumPostService.getPostByTitle(title);
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy danh sách bài viết theo tiêu đề thành công", posts));
    }

    // Thêm bình luận
    @PostMapping("/posts/{postId}/comments")
    public ResponseEntity<ApiResponse<AddCmtResponse>> addComment(
            @PathVariable("postId") Long postId,
            @RequestParam("userId") String userId,
            @RequestParam("content") String content) {

        Comment commentResponse = forumPostService.addComment(postId, userId, content);
        AddCmtResponse response = new AddCmtResponse(
                commentResponse.getId(),
                commentResponse.getContent(),
                commentResponse.getUser().getUserId(),
                commentResponse.getPost().getId(),
                commentResponse.getUser().getLastName() + " " + commentResponse.getUser().getFirstName(),
                commentResponse.getUser().getAvatarUrl(),
                commentResponse.getCreatedAt().toString()
        );

        // Thêm mã debug: Log thông tin trả về
        System.out.println("Trả về phản hồi bình luận:");
        System.out.println("ID bình luận: " + response.getId());
        System.out.println("Nội dung: " + response.getContent());
        System.out.println("ID người dùng: " + response.getUserId());

        return ResponseEntity.ok(new ApiResponse<>(true, "Thêm bình luận thành công!", response));
    }

    // Xóa bình luận
    @DeleteMapping("/posts/{postId}/comments/{commentId}")
    public ResponseEntity<ApiResponse<Void>> deleteComment(
            @PathVariable Long postId,
            HttpServletRequest httpServletRequest,
            @PathVariable Long commentId) {
        httpServletRequest.getAttribute("userId");

        // Gửi thông báo WebSocket
//        nếu cmt cha
        if (forumPostService.existsParentComment(commentId)==1) {
            forumPostService.deleteComment(postId, commentId);
            Map<String, Object> message = new HashMap<>();
            message.put("message", "Bình luận đã bị xóa");
            message.put("postId", postId);
            message.put("commentId", commentId);
            messagingTemplate.convertAndSend("/topic/post/" + postId + "/comments", message);
        } else { // nếu cmt con
            forumPostService.deleteComment(postId, commentId);
            Map<String, Object> message = new HashMap<>();
            message.put("message", "Trả lời đã bị xóa");
            message.put("postId", postId);
            message.put("commentId", commentId);
            messagingTemplate.convertAndSend("/topic/post/" + postId + "/comments", message);
        }

        return ResponseEntity.ok(new ApiResponse<>(true, "Xóa bình luận thành công!", null));
    }

    // Cập nhật bình luận
    // Cập nhật bình luận
    @PutMapping("/posts/{postId}/comments/{commentId}")
    public ResponseEntity<ApiResponse<CommentsByPostResponse>> updateComment(
            @PathVariable Long postId,
            HttpServletRequest httpServletRequest,
            @PathVariable Long commentId,
            @RequestParam String content) {
        httpServletRequest.getAttribute("userId");
        Comment updatedComment = forumPostService.updateComment(postId, commentId, content);

        // Tạo response cho bình luận đã cập nhật
        String authorName = updatedComment.getUser().getFirstName() != null && updatedComment.getUser().getLastName() != null
                ? updatedComment.getUser().getFirstName() + " " + updatedComment.getUser().getLastName()
                : "Anonymous";
        CommentsByPostResponse commentResponse = new CommentsByPostResponse(
                updatedComment.getId(),
                updatedComment.getContent(),
                updatedComment.getCreatedAt().toString(),
                updatedComment.getUser().getUserId(),
                updatedComment.getPost().getId(),
                updatedComment.getUser().getAvatarUrl(),
                authorName,
                updatedComment.getReplies().stream()
                        .map(reply -> new CommentsByPostResponse(
                                reply.getId(),
                                reply.getContent(),
                                reply.getCreatedAt().toString(),
                                reply.getUser().getUserId(),
                                reply.getPost().getId(),
                                reply.getUser().getAvatarUrl(),
                                reply.getUser().getFirstName() + " " + reply.getUser().getLastName(),
                                null,
                                reply.getParentComment() != null ? reply.getParentComment().getId() : null
                        )).collect(Collectors.toList()),
                updatedComment.getParentComment() != null ? updatedComment.getParentComment().getId() : null
        );

        // Gửi thông báo WebSocket
        messagingTemplate.convertAndSend(
                "/topic/post/" + postId + "/comments",
                new ApiResponse<>(true, "Bình luận đã được cập nhật", commentResponse)
        );

        return ResponseEntity.ok(new ApiResponse<>(true, "Cập nhật bình luận thành công!", commentResponse));
    }

    // Lấy tất cả bình luận theo bài viết
    @GetMapping("/posts/{postId}/comments")
    public ResponseEntity<ApiResponse<List<CommentsByPostResponse>>> getComments(
            @PathVariable Long postId) {
        List<CommentsByPostResponse> comments = forumPostService.getComments(postId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy danh sách bình luận thành công", comments));
    }

    // like bài viết
    @PostMapping("/posts/{id}/reactions")
    public ResponseEntity<ApiResponse<Void>> addReaction(
            @PathVariable Long id,
            HttpServletRequest httpServletRequest,
            @RequestParam String userId) {
        httpServletRequest.getAttribute("userId");
        forumPostService.addReaction(id, userId);

        // Gửi thông báo WebSocket
        Map<String, Object> message = new HashMap<>();
        message.put("message", "Bài viết được thích");
        message.put("postId", id);
        message.put("userId", userId);
        messagingTemplate.convertAndSend("/topic/post/" + id + "/reactions", message);

        return ResponseEntity.ok(new ApiResponse<>(true, "Đã thích!", null));
    }

    //unlike bài viết
    @DeleteMapping("/posts/{id}/reactions")
    public ResponseEntity<ApiResponse<Void>> removeReaction(
            @PathVariable Long id,
            HttpServletRequest httpServletRequest,
            @RequestParam String userId) {
        httpServletRequest.getAttribute("userId");
        forumPostService.removeReaction(id, userId);

        // Gửi thông báo WebSocket
        Map<String, Object> message = new HashMap<>();
        message.put("message", "Bài viết bị bỏ thích");
        message.put("postId", id);
        message.put("userId", userId);
        messagingTemplate.convertAndSend("/topic/post/" + id + "/reactions", message);

        return ResponseEntity.ok(new ApiResponse<>(true, "Đã bỏ thích!", null));
    }

    // Lấy tất cả danh mục
    @GetMapping("/categorys")
    public ResponseEntity<ApiResponse<List<Category>>> getAllCategorys() {
        List<Category> categorys = categoryRepository.findAll();
        if (categorys.isEmpty()) {
            return ResponseEntity.ok(new ApiResponse<>(true, "Danh sách danh mục rỗng", categorys));
        }
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy danh sách danh mục thành công", categorys));
    }

    // Lấy tất cả bài viết mà người dùng đã thích, trả về ID bài viết
    @GetMapping("/posts/reactions")
    public ResponseEntity<ApiResponse<List<Long>>> getPostUserLike(@RequestParam String userId) {
        List<Long> posts = forumPostService.getPostByUser(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy danh sách bài viết đã thích thành công", posts));
    }

    // Thêm trả lời
    @PostMapping("/posts/{postId}/comments/{commentId}/replies")
    public ResponseEntity<ApiResponse<RepCmtResponse>> addReply(
            @PathVariable("postId") Long postId,
            @PathVariable("commentId") Long commentId,
            @RequestParam("userId") String userId,
            @RequestParam("content") String content) {

        Comment replyResponse = forumPostService.addReply(postId, commentId, userId, content);
        RepCmtResponse response = new RepCmtResponse(
                replyResponse.getId(),
                replyResponse.getContent(),
                replyResponse.getUser().getUserId(),
                replyResponse.getPost().getId(),
                replyResponse.getParentComment().getId(),
                replyResponse.getUser().getLastName() + " " + replyResponse.getUser().getFirstName(),
                replyResponse.getUser().getAvatarUrl(),
                replyResponse.getCreatedAt().toString()
        );

        // Thêm mã debug: Log thông tin trả về
//        System.out.println("Trả về phản hồi trả lời:");
//        System.out.println("ID trả lời: " + response.getId());
//        System.out.println("Nội dung: " + response.getContent());
//        System.out.println("ID người dùng: " + response.getUserId());
//        System.out.println("ID bình luận cha: " + response.getParentCommentId());

        return ResponseEntity.ok(new ApiResponse<>(true, "Thêm trả lời thành công!", response));
    }
//
//    // Xử lý trạng thái "đang nhập"
//    @MessageMapping("/post/{postId}/typing")
//    @SendTo("/topic/post/{postId}/typing")
//    public TypingDTO handleTyping(@DestinationVariable Long postId, @Payload TypingDTO typingDTO) {
//        return new TypingDTO(typingDTO.getUserId(), typingDTO.getUsername(), true);
//    }
////
//    // Xử lý trạng thái "ngừng nhập"
//    @MessageMapping("/post/{postId}/stopTyping")
//    @SendTo("/topic/post/{postId}/typing")
//    public TypingDTO handleStopTyping(@DestinationVariable Long postId, @Payload TypingDTO typingDTO) {
//        return new TypingDTO(typingDTO.getUserId(), typingDTO.getUsername(), false);
//    }
}