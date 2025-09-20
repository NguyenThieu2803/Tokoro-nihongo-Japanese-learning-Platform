/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ConfirmationDialog } from "../../../components/Comfirm/confirm-diglog";
import { AnimatePresence } from "framer-motion";
import { showSuccessToast, showErrorToast } from "../../../utils/toast";
import "./Forum.css";

// Components
import { PostCard } from "../../../components/Forum/post-card";
import { PostDetail } from "../../../components/Forum/post-detail";
import { CreatePostModal } from "../../../components/Forum/create-post-modal";
import { Sidebar } from "../../../components/Forum/sidebar";
import { Pagination } from "../../../components/Forum/pagination";
import { CategoryFilter } from "../../../components/Forum/category-filter";
import { SearchBar } from "../../../components/Forum/search-bar";
import { PostInput } from "../../../components/Forum/post-input";
import { LoadingOverlay } from "../../../components/Loading/Loading";

// API functions
import {
  getCategories,
  getAllPosts,
  getTopPosts,
  getMyPosts,
  createPost,
  deletePost,
  updatePost,
  likePost,
  unlikePost,
  getLikedPosts,
  getComments,
  addComment,
  addReply,
} from "../../../apis/forum";

// WebSocket libraries
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

// Types
interface Category {
  id: number;
  name: string;
  description: string;
}

interface Post {
  id: number;
  category: string;
  title: string;
  author: string;
  authorInitials: string;
  avatar: string | null;
  time: string;
  likes: number;
  comments: number;
  tags: string[];
  image: string | null;
  content: string;
}

interface UserPost {
  id: number;
  title: string;
  category: string;
  time: string;
  likes: number;
  comments: number;
  image?: string;
  content: string;
  author: string;
  authorInitials: string;
  avatar: string | null;
}

interface TopPost {
  id: number;
  title: string;
  likes: number;
  comments: number;
  image: string;
}

interface Comment {
  id: number;
  author: string;
  content: string;
  time: string;
  userId: string;
  avatar: string | null;
  replies: {
    id: number;
    author: string;
    content: string;
    time: string;
    userId: string;
    avatar: string | null;
    parentCommentId?: number;
  }[];
}

interface UserInfo {
  userId: string;
  fullName: string;
  avatar: string;
}

const POSTS_PER_PAGE = 5;

export default function ForumPage() {
  // State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [selectedPostCategory, setSelectedPostCategory] =
    useState("Chưa phân loại");
  const [commentContent, setCommentContent] = useState("");
  const [replyContent, setReplyContent] = useState("");
  const [replyingToCommentId, setReplyingToCommentId] = useState<number | null>(
    null
  );
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [postToDelete, setPostToDelete] = useState<number | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stompClient, setStompClient] = useState<Client | null>(null);
  const [isWebSocketConnected, setIsWebSocketConnected] = useState(false);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [isImageRemoved, setIsImageRemoved] = useState(false);
  // Data state
  const [categories, setCategories] = useState<Category[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [userPosts, setUserPosts] = useState<UserPost[]>([]);
  const [topPosts, setTopPosts] = useState<TopPost[]>([]);
  const [comments, setComments] = useState<Record<number, Comment[]>>({});
  const [likedPosts, setLikedPosts] = useState<Record<number, boolean>>({});

  // Initialize navigate
  const navigate = useNavigate();

  // Check login status
  useEffect(() => {
    const userInfo = localStorage.getItem("userInfo");
    setIsLoggedIn(!!userInfo);
  }, []);

  const VITE_API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:4090/tokoro-api-application/v1";

  // Initialize WebSocket connection
  useEffect(() => {
    let client: Client | null = null;

    const connectWebSocket = () => {
      const socket = new SockJS(`${VITE_API_BASE_URL}/ws`);
      client = new Client({
        webSocketFactory: () => socket,
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        onConnect: () => {
          console.log("Connected to WebSocket");
          setStompClient(client);
          setIsWebSocketConnected(true);
          client?.subscribe("/topic/posts", (message) => {
            console.log("Received message on /topic/posts:", message.body);
            try {
              const response = JSON.parse(message.body);
              if (response.message === "Bài viết mới được tạo") {
                const newPost = response.data;
                const userInfo: UserInfo = JSON.parse(
                  localStorage.getItem("userInfo") || "{}"
                );
                const formattedPost: Post = {
                  id: newPost.id,
                  category: newPost.category,
                  title: newPost.title,
                  author: newPost.author || "Anonymous",
                  authorInitials: "",
                  avatar: newPost.avatarUrl || null,
                  time: new Date(newPost.createdAt).toLocaleDateString(
                    "en-US",
                    {
                      day: "numeric",
                      month: "numeric",
                      year: "numeric",
                    }
                  ),
                  likes: newPost.reactionCount || 0,
                  comments: newPost.commentCount || 0,
                  tags: [],
                  image: newPost.imageUrl || null,
                  content: newPost.content,
                };
                setPosts((prev) => [formattedPost, ...prev]);
                setTotalItems((prev) => prev + 1);
                if (newPost.author === userInfo.fullName) {
                  setSelectedPostId(newPost.id);
                }
              } else if (response.message === "Bài viết đã được cập nhật") {
                console.log("responsed", response);
                const updatedPost = response.data;
                const formattedPost: Post = {
                  id: updatedPost.id,
                  category: updatedPost.category,
                  title: updatedPost.title,
                  author: updatedPost.author || "Anonymous",
                  authorInitials: "",
                  avatar: updatedPost.avatarUrl || null,
                  time: new Date(updatedPost.createdAt).toLocaleDateString(
                    "en-US",
                    {
                      day: "numeric",
                      month: "numeric",
                      year: "numeric",
                    }
                  ),
                  likes: updatedPost.reactionCount || 0,
                  comments: updatedPost.commentCount || 0,
                  tags: [],
                  image: updatedPost.imageUrl || null,
                  content: updatedPost.content,
                };
                setPosts((prev) =>
                  prev.map((post) =>
                    post.id === updatedPost.id ? formattedPost : post
                  )
                );
                setUserPosts((prev) =>
                  prev.map((post) =>
                    post.id === updatedPost.id
                      ? {
                          id: updatedPost.id,
                          title: updatedPost.title,
                          category: updatedPost.category,
                          time: new Date(
                            updatedPost.createdAt
                          ).toLocaleDateString("en-US", {
                            day: "numeric",
                            month: "numeric",
                            year: "numeric",
                          }),
                          likes: updatedPost.reactionCount || 0,
                          comments: updatedPost.commentCount || 0,
                          image: updatedPost.imageUrl,
                          content: updatedPost.content,
                          author: updatedPost.author || "Anonymous",
                          authorInitials: post.authorInitials, // Giữ lại giá trị authorInitials
                          avatar: updatedPost.avatarUrl || null,
                        }
                      : post
                  )
                );
              }
            } catch (error) {
              console.error("Error parsing WebSocket message:", error);
            }
          });
        },
        onStompError: (error) => {
          console.error("WebSocket error:", error);
          setIsWebSocketConnected(false);
        },
        onDisconnect: () => {
          console.log("Disconnected from WebSocket");
          setIsWebSocketConnected(false);
        },
        onWebSocketClose: () => {
          console.log("WebSocket connection closed");
          setIsWebSocketConnected(false);
          setTimeout(connectWebSocket, 5000);
        },
      });

      client.activate();
    };

    connectWebSocket();

    return () => {
      if (client) {
        client.deactivate();
        console.log("WebSocket client deactivated");
      }
    };
  }, []);

  // WebSocket subscriptions for comments and reactions
  useEffect(() => {
    if (selectedPostId && stompClient && stompClient.connected) {
      console.log(
        `Subscribing to /topic/post/${selectedPostId}/comments and /reactions`
      );

      const commentSubscription = stompClient.subscribe(
        `/topic/post/${selectedPostId}/comments`,
        (message) => {
          console.log(
            `Received message on /topic/post/${selectedPostId}/comments:`,
            message.body
          );
          try {
            const response = JSON.parse(message.body);
            const newComment = response.result;

            setComments((prev) => {
              const updatedComments = [...(prev[selectedPostId] || [])];

              if (response.message === "Add new cmt") {
                const commentToAdd = {
                  id: newComment.id,
                  author: newComment.firstName || "Anonymous",
                  content: newComment.content,
                  time: new Date(newComment.createdAt).toLocaleString("en-US"),
                  userId: newComment.userId,
                  avatar: newComment.avatarUrl || null,
                  replies: [],
                };

                const existingCommentIndex = updatedComments.findIndex(
                  (comment) => comment.id === newComment.id
                );
                if (existingCommentIndex === -1) {
                  updatedComments.push(commentToAdd);
                  setPosts((prevPosts) =>
                    prevPosts.map((post) =>
                      post.id === selectedPostId
                        ? { ...post, comments: post.comments + 1 }
                        : post
                    )
                  );
                }
              } else if (response.message === "Trả lời mới được thêm") {
                const parentCommentIndex = updatedComments.findIndex(
                  (comment) => comment.id === newComment.parentCommentId
                );

                if (parentCommentIndex !== -1) {
                  const replyToAdd = {
                    id: newComment.id,
                    author: newComment.firstName || "Anonymous",
                    content: newComment.content,
                    time: new Date(newComment.createdAt).toLocaleString(
                      "en-US"
                    ),
                    userId: newComment.userId,
                    avatar: newComment.avatarUrl || null,
                    parentCommentId: newComment.parentCommentId,
                  };

                  const existingReplyIndex = updatedComments[
                    parentCommentIndex
                  ].replies.findIndex((reply) => reply.id === newComment.id);
                  if (existingReplyIndex === -1) {
                    updatedComments[parentCommentIndex].replies.push(
                      replyToAdd
                    );
                    setPosts((prevPosts) =>
                      prevPosts.map((post) =>
                        post.id === selectedPostId
                          ? { ...post, comments: post.comments + 1 }
                          : post
                      )
                    );
                  }
                }
                // } else if (response.message === "Bình luận đã bị xóa") {
                //   const updatedCommentsFiltered = updatedComments.filter(
                //     (comment) => comment.id !== response.commentId
                //   );
                //   setPosts((prevPosts) =>
                //     prevPosts.map((post) =>
                //       post.id === selectedPostId
                //         ? { ...post, comments: post.comments - 1 }
                //         : post
                //     )
                //   );
                //   return { ...prev, [selectedPostId]: updatedCommentsFiltered };
              } else if (response.message === "Bình luận đã bị xóa") {
                const commentToDelete = comments[selectedPostId]?.find(
                  (comment) => comment.id === response.commentId
                );
                const deletedRepliesCount = commentToDelete
                  ? commentToDelete.replies.length
                  : 0;
                const totalDeletedComments = 1 + deletedRepliesCount; // 1 cho bình luận cha + số bình luận con

                const updatedCommentsFiltered = updatedComments.filter(
                  (comment) => comment.id !== response.commentId
                );
                setPosts((prevPosts) =>
                  prevPosts.map((post) =>
                    post.id === selectedPostId
                      ? {
                          ...post,
                          comments: post.comments - totalDeletedComments,
                        }
                      : post
                  )
                );
                return { ...prev, [selectedPostId]: updatedCommentsFiltered };
              } else if (response.message === "Trả lời đã bị xóa") {
                const updatedCommentsWithRepliesFiltered = updatedComments.map(
                  (comment) => {
                    const filteredReplies = comment.replies.filter(
                      (reply) => reply.id !== response.commentId
                    );
                    return {
                      ...comment,
                      replies: filteredReplies,
                    };
                  }
                );
                setPosts((prevPosts) =>
                  prevPosts.map((post) =>
                    post.id === selectedPostId
                      ? {
                          ...post,
                          comments:
                            post.comments -
                            (updatedComments.some((c) =>
                              c.replies.some((r) => r.id === response.commentId)
                            )
                              ? 1
                              : 0),
                        }
                      : post
                  )
                );
                return {
                  ...prev,
                  [selectedPostId]: updatedCommentsWithRepliesFiltered,
                };
              } else if (response.message === "Bình luận đã được cập nhật") {
                const commentIndex = updatedComments.findIndex(
                  (comment) => comment.id === newComment.id
                );
                if (commentIndex !== -1) {
                  updatedComments[commentIndex] = {
                    ...updatedComments[commentIndex],
                    content: newComment.content,
                    time: new Date(newComment.createdAt).toLocaleString(
                      "en-US"
                    ),
                  };
                } else {
                  const parentCommentIndex = updatedComments.findIndex(
                    (comment) =>
                      comment.replies.some(
                        (reply) => reply.id === newComment.id
                      )
                  );
                  if (parentCommentIndex !== -1) {
                    const replyIndex = updatedComments[
                      parentCommentIndex
                    ].replies.findIndex((reply) => reply.id === newComment.id);
                    if (replyIndex !== -1) {
                      updatedComments[parentCommentIndex].replies[replyIndex] =
                        {
                          ...updatedComments[parentCommentIndex].replies[
                            replyIndex
                          ],
                          content: newComment.content,
                          time: new Date(newComment.createdAt).toLocaleString(
                            "en-US"
                          ),
                        };
                    }
                  }
                }
                return { ...prev, [selectedPostId]: updatedComments };
              }

              return { ...prev, [selectedPostId]: updatedComments };
            });
          } catch (error) {
            console.error("Error parsing WebSocket message:", error);
          }
        }
      );

      const reactionSubscription = stompClient.subscribe(
        `/topic/post/${selectedPostId}/reactions`,
        (message) => {
          console.log(
            `Received message on /topic/post/${selectedPostId}/reactions:`,
            message.body
          );
          try {
            const response = JSON.parse(message.body);
            const { message: action, postId, userId } = response;
            const currentUserId = JSON.parse(
              localStorage.getItem("userInfo") || "{}"
            ).userId;

            // Chỉ cập nhật số lượt like nếu thông điệp không phải từ người dùng hiện tại
            if (userId !== currentUserId) {
              setPosts((prevPosts) =>
                prevPosts.map((post) =>
                  post.id === postId
                    ? {
                        ...post,
                        likes:
                          action === "Bài viết được thích"
                            ? post.likes + 1
                            : post.likes - 1,
                      }
                    : post
                )
              );
              setUserPosts((prevUserPosts) =>
                prevUserPosts.map((post) =>
                  post.id === postId
                    ? {
                        ...post,
                        likes:
                          action === "Bài viết được thích"
                            ? post.likes + 1
                            : post.likes - 1,
                      }
                    : post
                )
              );
            }

            // Cập nhật trạng thái likedPosts nếu thông điệp liên quan đến người dùng hiện tại
            if (userId === currentUserId) {
              setLikedPosts((prev) => ({
                ...prev,
                [postId]: action === "Bài viết được thích",
              }));
            }
          } catch (error) {
            console.error("Error parsing WebSocket message:", error);
          }
        }
      );

      return () => {
        console.log(
          `Unsubscribing from /topic/post/${selectedPostId}/comments and /reactions`
        );
        commentSubscription.unsubscribe();
        reactionSubscription.unsubscribe();
      };
    }
  }, [selectedPostId, stompClient, isWebSocketConnected]);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [
          categoriesResult,
          postsResult,
          likedPostIds,
          topPostsResult,
          myPostsResult,
        ] = await Promise.all([
          getCategories(),
          getAllPosts(),
          getLikedPosts(),
          getTopPosts(),
          getMyPosts(),
        ]);

        if (!categoriesResult)
          throw new Error("Failed to fetch categories from API");
        setCategories(categoriesResult);
        setSelectedCategory(categoriesResult[0]?.name || "Chưa phân loại");

        if (!postsResult) throw new Error("Failed to fetch posts from API");
        const formattedPosts: Post[] = postsResult.posts.map((post: any) => ({
          id: post.id,
          category: post.category,
          title: post.title,
          author: post.author || "Anonymous",
          authorInitials: "",
          avatar: post.avatarUrl || null,
          time: new Date(post.createdAt).toLocaleDateString("en-US"),
          likes: post.likes || 0,
          comments: post.comments || 0,
          tags: [],
          image: post.imageUrl,
          content: post.content,
        }));
        setPosts(formattedPosts);

        const initialLikedPosts = formattedPosts.reduce(
          (acc: Record<number, boolean>, post: Post) => {
            acc[post.id] = likedPostIds.includes(post.id);
            return acc;
          },
          {}
        );
        setLikedPosts(initialLikedPosts);

        const commentPromises = formattedPosts.map((post) =>
          getComments(post.id)
        );
        const allComments = await Promise.all(commentPromises);
        const commentsData: Record<number, Comment[]> = {};

        allComments.forEach((comments, index) => {
          const postId = formattedPosts[index].id;
          commentsData[postId] = comments.map((comment: any) => ({
            id: comment.id,
            author:
              comment.firstName === "null null"
                ? "Anonymous"
                : comment.firstName,
            content: comment.content,
            time: new Date(comment.createdAt).toLocaleString("en-US"),
            userId: comment.userId,
            avatar: comment.avatarUrl || null,
            replies: comment.replies
              ? comment.replies.map((reply: any) => ({
                  id: reply.id,
                  author:
                    reply.firstName === "null null"
                      ? "Anonymous"
                      : reply.firstName,
                  content: reply.content,
                  time: new Date(reply.createdAt).toLocaleString("en-US"),
                  userId: reply.userId,
                  avatar: reply.avatarUrl || null,
                  parentCommentId: reply.parentCommentId,
                }))
              : [],
          }));
        });
        setComments(commentsData);

        if (!topPostsResult)
          throw new Error("Failed to fetch top posts from API");
        const formattedTopPosts: TopPost[] = topPostsResult.map(
          (post: any) => ({
            id: post.id,
            title: post.title,
            likes: post.likes,
            comments: post.comments,
            image:
              post.imageUrl ||
              "https://png.pngtree.com/png-clipart/20190116/ourlarge/pngtree-holiday-homework-write-homework-operation-little-boy-png-image_380942.jpg",
          })
        );
        setTopPosts(formattedTopPosts);

        if (myPostsResult) {
          const formattedUserPosts: UserPost[] = myPostsResult.map(
            (post: any) => ({
              id: post.id,
              title: post.title,
              category: post.category.trim(),
              time: new Date(post.createdAt).toLocaleDateString("en-US"),
              likes: post.likes,
              comments: post.comments,
              image: post.imageUrl || undefined,
              content: post.content,
              author: post.author === "null null" ? "Anonymous" : post.author,
              authorInitials: "",
              avatar:
                post.avatarUrl ||
                "https://png.pngtree.com/png-clipart/20190116/ourlarge/pngtree-holiday-homework-write-homework-operation-little-boy-png-image_380942.jpg",
            })
          );
          setUserPosts(formattedUserPosts);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("An error occurred. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Update totalItems based on filtered posts
  useEffect(() => {
    const filteredPosts = posts
      .filter((post) => {
        return !selectedCategory || post.category === selectedCategory;
      })
      .filter((post) => {
        const query = searchQuery.toLowerCase();
        return (
          searchQuery === "" ||
          post.title.toLowerCase().includes(query) ||
          post.content.toLowerCase().includes(query) ||
          (post.tags &&
            post.tags.some((tag) => tag.toLowerCase().includes(query)))
        );
      });
    setTotalItems(filteredPosts.length);
    setCurrentPage(1);
  }, [posts, selectedCategory, searchQuery]);

  // Handle opening post modal or redirecting to login
  const handleOpenPostModal = () => {
    if (!isLoggedIn) {
      navigate("/login");
      showErrorToast("Please log in to create a post!");
    } else {
      setIsPostModalOpen(true);
    }
  };

  // Handlers
  const handleSubmitPost = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const response = await createPost(
        postTitle,
        postContent,
        selectedPostCategory,
        selectedImages
      );
      console.log("Create post response:", response); // Log phản hồi để kiểm tra
      if (!response) {
        throw new Error("No response from server");
      }
      if (!response.success) {
        throw new Error(response.message || "Failed to create post");
      }
      if (!response.result?.id) {
        throw new Error("No post ID returned from server");
      }

      const userInfo: UserInfo = JSON.parse(
        localStorage.getItem("userInfo") || "{}"
      );
      const newUserPost: UserPost = {
        id: response.result.id,
        title: postTitle,
        category: selectedPostCategory,
        time: "Just now",
        likes: 0,
        comments: 0,
        image:
          response.result.imageUrl ||
          (selectedImages.length > 0
            ? URL.createObjectURL(selectedImages[0])
            : ""),
        content: postContent,
        author: userInfo.fullName || "Anonymous",
        authorInitials: "",
        avatar:
          userInfo.avatar ||
          "https://cdn.kona-blue.com/upload/kona-blue_com/post/images/2024/09/21/476/avatar-shin-cute-4.jpg",
      };

      // Cập nhật cả userPosts và posts
      setUserPosts((prev) => [newUserPost, ...prev]);
      // setPosts((prev) => [formattedPost, ...prev]); // Thêm bài viết mới vào posts
      setTotalItems((prev) => prev + 1);
      setComments((prev) => ({ ...prev, [newUserPost.id]: [] }));
      setSelectedPostId(response.result.id); // Thiết lập selectedPostId
      showSuccessToast("Post created successfully!");
    } catch (error: any) {
      console.error("Error creating post:", error);
      showErrorToast(
        error.message ||
          "Failed to create post. Please check your input and try again."
      );
    } finally {
      setIsSubmitting(false);
      setPostTitle("");
      setPostContent("");
      setSelectedImages([]);
      setSelectedPostCategory("Chưa phân loại");
      setIsPostModalOpen(false);
    }
  }, [
    isSubmitting,
    postTitle,
    postContent,
    selectedPostCategory,
    selectedImages,
  ]);
  const toggleLike = async (postId: number) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const isLiked = likedPosts[postId] || false;
    const originalLikedPosts = { ...likedPosts };

    try {
      let response;
      if (isLiked) {
        response = await unlikePost(postId);
        if (response.success) {
          setLikedPosts((prev) => ({ ...prev, [postId]: false }));
          // Cập nhật số lượt like cục bộ cho người dùng hiện tại
          setPosts((prevPosts) =>
            prevPosts.map((post) =>
              post.id === postId ? { ...post, likes: post.likes - 1 } : post
            )
          );
          setUserPosts((prevUserPosts) =>
            prevUserPosts.map((post) =>
              post.id === postId ? { ...post, likes: post.likes - 1 } : post
            )
          );
          showSuccessToast("Unliked successfully!");
        } else {
          throw new Error(response.message || "Failed to unlike!");
        }
      } else {
        response = await likePost(postId);
        if (response.success) {
          setLikedPosts((prev) => ({ ...prev, [postId]: true }));
          // Cập nhật số lượt like cục bộ cho người dùng hiện tại
          setPosts((prevPosts) =>
            prevPosts.map((post) =>
              post.id === postId ? { ...post, likes: post.likes + 1 } : post
            )
          );
          setUserPosts((prevUserPosts) =>
            prevUserPosts.map((post) =>
              post.id === postId ? { ...post, likes: post.likes + 1 } : post
            )
          );
          showSuccessToast("Liked successfully!");
        } else {
          throw new Error(response.message || "Failed to like!");
        }
      }
    } catch (error: any) {
      console.error("Error toggling like:", error);
      showErrorToast(error.response?.data?.message || "Please try again!");
      setLikedPosts(originalLikedPosts);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitComment = async (postId: number) => {
    if (isSubmitting || !commentContent.trim()) return;
    setIsSubmitting(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
      const response = await addComment(
        postId,
        userInfo.userId,
        commentContent
      );

      if (response.success && response.result) {
        const newComment = {
          id: response.result.id,
          author: response.result.nameAuthor || "Anonymous",
          content: response.result.content,
          time: new Date(response.result.createdAt).toLocaleString("en-US"),
          userId: response.result.userId,
          avatar: response.result.avatarUrl || null,
          replies: [],
        };

        setComments((prev) => {
          const updatedComments = [...(prev[postId] || [])];
          const existingCommentIndex = updatedComments.findIndex(
            (comment) => comment.id === newComment.id
          );
          if (existingCommentIndex === -1) {
            updatedComments.push(newComment);
            setPosts((prevPosts) =>
              prevPosts.map((post) =>
                post.id === postId
                  ? { ...post, comments: post.comments + 1 }
                  : post
              )
            );
          }
          return { ...prev, [postId]: updatedComments };
        });

        showSuccessToast("Comment added successfully!");
      } else {
        throw new Error(response.message || "Failed to add comment");
      }
    } catch (error: any) {
      console.error("Error submitting comment:", error);
      showErrorToast(error.message || "Please try again!");
    } finally {
      setIsSubmitting(false);
      setCommentContent("");
    }
  };

  const handleSubmitReply = async (postId: number, commentId: number) => {
    if (isSubmitting || !replyContent.trim()) return;
    setIsSubmitting(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
      const response = await addReply(
        postId,
        commentId,
        userInfo.userId,
        replyContent
      );

      if (response.success && response.result) {
        const newReply = {
          id: response.result.id,
          author: response.result.nameAuthor || "Anonymous",
          content: response.result.content,
          time: new Date(response.result.createdAt).toLocaleString("en-US"),
          userId: response.result.userId,
          avatar: response.result.avatarUrl || null,
          parentCommentId: response.result.parentCommentId,
        };

        setComments((prev) => {
          const updatedComments = [...(prev[postId] || [])];
          const parentCommentIndex = updatedComments.findIndex(
            (comment) => comment.id === commentId
          );
          if (parentCommentIndex !== -1) {
            const existingReplyIndex = updatedComments[
              parentCommentIndex
            ].replies.findIndex((reply) => reply.id === newReply.id);
            if (existingReplyIndex === -1) {
              updatedComments[parentCommentIndex].replies.push(newReply);
              setPosts((prevPosts) =>
                prevPosts.map((post) =>
                  post.id === postId
                    ? { ...post, comments: post.comments + 1 }
                    : post
                )
              );
            }
          }
          return { ...prev, [postId]: updatedComments };
        });

        showSuccessToast("Reply added successfully!");
      } else {
        throw new Error(response.message || "Failed to add reply");
      }
    } catch (error: any) {
      console.error("Error submitting reply:", error);
      showErrorToast(error.message || "Failed to add reply. Please try again!");
    } finally {
      setIsSubmitting(false);
      setReplyContent("");
      setReplyingToCommentId(null);
    }
  };

  const handleDeletePost = (postId: number) => {
    setPostToDelete(postId);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeletePost = async () => {
    if (postToDelete === null) return;
    try {
      const response = await deletePost(postToDelete);
      if (response && response.success) {
        setUserPosts((prev) => prev.filter((post) => post.id !== postToDelete));
        setPosts((prev) => prev.filter((post) => post.id !== postToDelete));
        setComments((prev) => {
          const newComments = { ...prev };
          delete newComments[postToDelete];
          return newComments;
        });
        setTotalItems((prev) => prev - 1);
        showSuccessToast("Post deleted successfully!");
      } else {
        showErrorToast("Failed to delete post. Please try again!");
      }
    } catch (error: any) {
      showErrorToast(
        error.response?.data?.message ||
          "Failed to delete post. Please try again!"
      );
      console.error("Error deleting post:", error);
    } finally {
      setIsDeleteDialogOpen(false);
      setPostToDelete(null);
    }
  };

  const handleEditPost = (postId: number) => {
    const postToEdit = userPosts.find((post) => post.id === postId);
    if (postToEdit) {
      setPostTitle(postToEdit.title);
      setPostContent(postToEdit.content || "");
      setSelectedPostCategory(postToEdit.category);
      setSelectedImages([]);
      setSelectedPostId(postId);
      setIsPostModalOpen(true);
    }
  };

  const handleUpdatePost = async () => {
    if (isSubmitting || !selectedPostId) return;
    setIsSubmitting(true);
    try {
      const response = await updatePost(
        selectedPostId,
        postTitle,
        postContent,
        selectedPostCategory,
        isImageRemoved ? [] : selectedImages
      );

      if (response && response.success) {
        const userInfo: UserInfo = JSON.parse(
          localStorage.getItem("userInfo") || "{}"
        );
        const postToEdit = userPosts.find((p) => p.id === selectedPostId);
        const updatedPost: UserPost = {
          id: selectedPostId,
          title: postTitle,
          category: selectedPostCategory,
          time: "Just now",
          likes: postToEdit?.likes || 0,
          comments: postToEdit?.comments || 0,
          image:
            selectedImages.length > 0
              ? URL.createObjectURL(selectedImages[0])
              : isImageRemoved
              ? undefined
              : postToEdit?.image || response.result?.image || "",
          content: postContent,
          author: userInfo.fullName || "Anonymous",
          authorInitials: postToEdit?.authorInitials || "ND",
          avatar:
            userInfo.avatar ||
            "https://cdn.kona-blue.com/upload/kona-blue_com/post/images/2024/09/21/476/avatar-shin-cute-4.jpg",
        };

        setUserPosts((prev) =>
          prev.map((post) => (post.id === selectedPostId ? updatedPost : post))
        );
        setPosts((prev) =>
          prev.map((post) =>
            post.id === selectedPostId
              ? {
                  ...post,
                  title: postTitle,
                  category: selectedPostCategory,
                  image: updatedPost.image || null,
                  content: postContent,
                  time: "Just now",
                }
              : post
          )
        );
        showSuccessToast("Post updated successfully!");
      } else {
        showErrorToast("Failed to update post. Please try again!");
      }
    } catch (error: any) {
      console.log("Error updating post:", error);
      showErrorToast(
        error.response?.data?.message ||
          "Failed to update post. Please try again!"
      );
      console.error("Error updating post:", error);
    } finally {
      setIsSubmitting(false);
      setPostTitle("");
      setPostContent("");
      setSelectedImages([]);
      setSelectedPostCategory("Chưa phân loại");
      setIsPostModalOpen(false);
      setSelectedPostId(null);
      setIsImageRemoved(false);
    }
  };

  const handleViewPost = (postId: number) => {
    setSelectedPostId(postId);
  };

  const handleRemoveExistingImage = () => {
    if (selectedPostId) {
      setIsImageRemoved(true); // Đánh dấu ảnh bị xóa tạm thời
    }
  };
  const filteredPosts = posts
    .filter((post) => {
      return !selectedCategory || post.category === selectedCategory;
    })
    .filter((post) => {
      const query = searchQuery.toLowerCase();
      return (
        searchQuery === "" ||
        post.title.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        (post.tags &&
          post.tags.some((tag) => tag.toLowerCase().includes(query)))
      );
    });

  const indexOfLastPost = currentPage * POSTS_PER_PAGE;
  const indexOfFirstPost = indexOfLastPost - POSTS_PER_PAGE;
  const currentPosts = filteredPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(totalItems / POSTS_PER_PAGE);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
  const nextPage = () =>
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const prevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

  const selectedPost = [...posts, ...userPosts].find(
    (post) => post.id === selectedPostId
  );

  return (
    <div className="max-w-7xl mx-auto p-4 flex gap-8">
      <AnimatePresence>{loading && <LoadingOverlay />}</AnimatePresence>

      <div className="flex-1 max-w-4xl">
        {!selectedPostId && <PostInput onOpenModal={handleOpenPostModal} />}
        <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />

        {loading && <div>Loading...</div>}
        {error && <div className="text-red-500">{error}</div>}

        <AnimatePresence mode="wait">
          {selectedPostId && selectedPost ? (
            <PostDetail
              post={selectedPost as Post}
              likedPosts={likedPosts}
              toggleLike={toggleLike}
              comments={comments[selectedPost.id] || []}
              onClose={() => setSelectedPostId(null)}
              onSubmitComment={handleSubmitComment}
              onSubmitReply={handleSubmitReply}
              commentContent={commentContent}
              setCommentContent={setCommentContent}
              replyContent={replyContent}
              setReplyContent={setReplyContent}
              replyingToCommentId={replyingToCommentId}
              setReplyingToCommentId={setReplyingToCommentId}
              setComments={(newComments) =>
                setComments((prev) => ({
                  ...prev,
                  [selectedPost.id]: newComments,
                }))
              }
              isLoggedIn={isLoggedIn}
            />
          ) : (
            <div className="space-y-6">
              {currentPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  likedPosts={likedPosts}
                  toggleLike={toggleLike}
                  handleViewPost={handleViewPost}
                />
              ))}
            </div>
          )}
        </AnimatePresence>

        {!selectedPostId && filteredPosts.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            paginate={paginate}
            prevPage={prevPage}
            nextPage={nextPage}
          />
        )}
      </div>

      <Sidebar
        isLoggedIn={isLoggedIn}
        userPosts={userPosts}
        topPosts={topPosts}
        handleEditPost={handleEditPost}
        handleDeletePost={handleDeletePost}
        handleViewPost={handleViewPost}
      />

      <CreatePostModal
        isOpen={isPostModalOpen}
        onClose={() => {
          setIsPostModalOpen(false);
          setSelectedPostId(null);
          setPostTitle("");
          setPostContent("");
          setSelectedImages([]);
          setSelectedPostCategory("Chưa phân loại");
          setIsImageRemoved(false);
        }}
        onSubmit={selectedPostId ? handleUpdatePost : handleSubmitPost}
        postTitle={postTitle}
        setPostTitle={setPostTitle}
        postContent={postContent}
        setPostContent={setPostContent}
        selectedImages={selectedImages}
        setSelectedImages={setSelectedImages}
        selectedCategory={selectedPostCategory}
        setSelectedCategory={setSelectedPostCategory}
        categories={categories.map((cat) => cat.name)}
        isEditing={!!selectedPostId}
        existingImage={userPosts.find((p) => p.id === selectedPostId)?.image}
        onRemoveExistingImage={handleRemoveExistingImage}
      />

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        title="Delete Post"
        description="Are you sure you want to delete this post? This action cannot be undone."
        onConfirm={confirmDeletePost}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />
    </div>
  );
}
