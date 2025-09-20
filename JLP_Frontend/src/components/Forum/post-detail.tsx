/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from "react";
import { Heart, MessageCircle, Reply, Share2, Edit, Trash } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { motion } from "framer-motion";
import { deleteComment, updateComment, getComments } from "../../apis/forum";
import { showSuccessToast, showErrorToast } from "../../utils/toast";
import { Textarea } from "@headlessui/react";

export interface Post {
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
    parentCommentId?: number; // Thêm trường này
  }[];
}

interface PostDetailProps {
  post: Post;
  likedPosts: Record<number, boolean>;
  toggleLike: (postId: number) => void;
  comments: Comment[];
  onClose: () => void;
  onSubmitComment: (postId: number) => void;
  onSubmitReply: (postId: number, commentId: number) => void;
  commentContent: string;
  setCommentContent: (content: string) => void;
  replyContent: string;
  setReplyContent: (content: string) => void;
  replyingToCommentId: number | null;
  setReplyingToCommentId: (commentId: number | null) => void;
  setComments: (comments: Comment[]) => void;
  isLoggedIn: boolean;
}

export function PostDetail({
  post,
  likedPosts,
  toggleLike,
  comments,
  onClose,
  onSubmitComment,
  onSubmitReply,
  commentContent,
  setCommentContent,
  replyContent,
  setReplyContent,
  replyingToCommentId,
  setReplyingToCommentId,
  setComments,
  isLoggedIn,
}: PostDetailProps) {
  const detailVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.4, ease: "easeOut" },
    },
    exit: {
      opacity: 0,
      y: 20,
      scale: 0.95,
      transition: { duration: 0.3, ease: "easeIn" },
    },
  };

  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editCommentContent, setEditCommentContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const currentUserId = userInfo.userId || "";

  useEffect(() => {
    console.log("isLoggedIn:", isLoggedIn);
    console.log("Rendering comments:", comments);
  }, [isLoggedIn, comments]);

  const handleDeleteComment = async (postId: number, commentId: number) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const response = await deleteComment(postId, commentId);
      if (response.success) {
        const updatedComments = await getComments(postId);
        setComments(
          updatedComments.map((comment: any) => ({
            id: comment.id,
            author:
              comment.firstName === "null null"
                ? "Anonymous"
                : comment.firstName,
            content: comment.content,
            time: new Date(comment.createdAt).toLocaleString("vi-VN"),
            userId: comment.userId,
            avatar: comment.avatarUrl || null,
            replies:
              comment.replies?.map((reply: any) => ({
                id: reply.id,
                author:
                  reply.firstName === "null null"
                    ? "Anonymous"
                    : reply.firstName,
                content: reply.content,
                time: new Date(reply.createdAt).toLocaleString("vi-VN"),
                userId: reply.userId,
                avatar:
                  reply.avatar ||
                  "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg",
                parentCommentId: reply.parentCommentId,
              })) || [],
          }))
        );
        showSuccessToast("Removed cmt!");
      }
    } catch (error) {
      showErrorToast("Please try again!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateComment = async (
    postId: number,
    commentId: number,
    content: string
  ) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const response = await updateComment(postId, commentId, content);
      if (response.success) {
        const updatedComments = await getComments(postId);
        setComments(
          updatedComments.map((comment: any) => ({
            id: comment.id,
            author:
              comment.firstName === "null null"
                ? "https://png.pngtree.com/png-clipart/20190116/ourlarge/pngtree-holiday-homework-write-homework-operation-little-boy-png"
                : comment.firstName,
            content: comment.content,
            time: new Date(comment.createdAt).toLocaleString("vi-VN"),
            userId: comment.userId,
            avatar: comment.avatarUrl || null,
            replies:
              comment.replies?.map((reply: any) => ({
                id: reply.id,
                author:
                  reply.firstName === "null null"
                    ? "Anonymous"
                    : reply.firstName,
                content: reply.content,
                time: new Date(reply.createdAt).toLocaleString("vi-VN"),
                userId: reply.userId,
                avatar:
                  reply.avatar ||
                  "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg",
                parentCommentId: reply.parentCommentId,
              })) || [],
          }))
        );
        setEditingCommentId(null);
        showSuccessToast("Updated cmt!");
      }
    } catch (error) {
      showErrorToast("Please try again!");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      className="bg-white rounded-xl p-5 shadow-lg border border-gray-100"
      variants={detailVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage
              src={
                post.avatar ||
                "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"
              }
              alt={post.author}
            />
            <AvatarFallback>{post.authorInitials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-gray-800">{post.author}</p>
            <p className="text-sm text-gray-500">{post.time}</p>
          </div>
        </div>
        <motion.button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 p-1 rounded-full"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          ✕
        </motion.button>
      </div>

      <h2 className="text-2xl font-semibold text-gray-800 mb-3">
        {post.title}
      </h2>
      <p className="text-gray-600 mb-4">{post.content}</p>

      {post.image && (
        <div className="mb-4 rounded-lg overflow-hidden">
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-64 object-cover"
          />
        </div>
      )}

      <div className="flex items-center gap-3 mb-6">
        <motion.button
          onClick={() => toggleLike(post.id)}
          className={`flex items-center gap-1 ${likedPosts[post.id] ? "text-red-500" : "text-gray-500"
            } hover:text-red-500 transition-colors duration-200`}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          disabled={isSubmitting}
        >
          <Heart
            className={`h-5 w-5 ${likedPosts[post.id] ? "fill-current" : ""}`}
          />
          <span>{post.likes.toLocaleString()} Like</span>
        </motion.button>
        <button className="flex items-center gap-1 text-gray-500">
          <MessageCircle className="h-5 w-5" />
          <span>{post.comments.toLocaleString()} Comment</span>
        </button>
        <motion.button
          onClick={() => {
            const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
              window.location.origin + "/forum?post=" + post.id
            )}`;
            window.open(shareUrl, "_blank", "width=600,height=400");
          }}
          className="flex items-center gap-1 text-gray-500 hover:text-blue-600 transition-colors duration-200"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Share2 className="h-5 w-5" />
          <span>Share</span>
        </motion.button>
      </div>

      {isLoggedIn && (
        <div className="mb-6">
          <textarea
            value={commentContent}
            onChange={(e) => setCommentContent(e.target.value)}
            className="w-full p-2 border border-gray-200 rounded-lg resize-none focus:outline-none focus:border-blue-500 bg-gray-50 text-gray-800 placeholder:text-gray-400"
            placeholder="Write a comment..."
            rows={2}
          />
          <motion.button
            onClick={() => {
              if (!isSubmitting && commentContent.trim()) {
                onSubmitComment(post.id);
              }
            }}
            className="mt-2 px-4 py-1 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={isSubmitting || !commentContent.trim()}
          >
            Send
          </motion.button>
        </div>
      )}

      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="border-t border-gray-200 pt-4">
            <div className="flex items-start gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage
                  src={
                    comment.avatar ||
                    "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"
                  }
                  alt={comment.author}
                />
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-semibold text-gray-900">
                    {comment.author || "https://png.pngtree.com/png-clipart/20190116/ourlarge/pngtree-holiday-homework-write-homework-operation-little-boy-png"}
                  </p>
                  {comment.userId === currentUserId && (
                    <span className="text-sm text-blue-500">(Bạn)</span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mb-1">{comment.time}</p>
                {editingCommentId === comment.id ? (
                  <div>
                    <Textarea
                      value={editCommentContent}
                      onChange={(e) => setEditCommentContent(e.target.value)}
                      className="w-full p-2 border border-gray-200 rounded-lg resize-none focus:outline-none focus:border-blue-500 bg-gray-50 text-gray-800"
                      rows={2}
                    />
                    <div className="flex gap-2 mt-2">
                      <motion.button
                        onClick={() => {
                          if (!isSubmitting && editCommentContent.trim()) {
                            handleUpdateComment(
                              post.id,
                              comment.id,
                              editCommentContent
                            );
                          }
                        }}
                        className="px-4 py-1 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={isSubmitting || !editCommentContent.trim()}
                      >
                        Lưu
                      </motion.button>
                      <motion.button
                        onClick={() => setEditingCommentId(null)}
                        className="px-4 py-1 text-gray-600 hover:text-gray-800 bg-gray-100 rounded-lg font-medium transition-colors duration-200"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Hủy
                      </motion.button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-600">{comment.content}</p>
                )}
                <div className="flex gap-2 mt-2">
                  {isLoggedIn && (
                    <motion.button
                      onClick={() => setReplyingToCommentId(comment.id)}
                      className="text-blue-500 hover:text-blue-700 text-sm flex items-center gap-1"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Reply className="h-4 w-4" />
                      Trả lời
                    </motion.button>
                  )}
                  {isLoggedIn && comment.userId === currentUserId && (
                    <>
                      <motion.button
                        onClick={() => {
                          setEditingCommentId(comment.id);
                          setEditCommentContent(comment.content);
                        }}
                        className="text-green-500 hover:text-green-700 text-sm flex items-center gap-1"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Edit className="h-4 w-4" />
                        Sửa
                      </motion.button>
                      <motion.button
                        onClick={() => handleDeleteComment(post.id, comment.id)}
                        className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={isSubmitting}
                      >
                        <Trash className="h-4 w-4" />
                        Xóa
                      </motion.button>
                    </>
                  )}
                </div>

                {replyingToCommentId === comment.id && isLoggedIn && (
                  <div className="mt-2">
                    <textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      className="w-full p-2 border border-gray-200 rounded-lg resize-none focus:outline-none focus:border-blue-500 bg-gray-50 text-gray-800 placeholder:text-gray-400"
                      placeholder="Write a reply..."
                      rows={1}
                    />
                    <div className="flex gap-2 mt-2">
                      <motion.button
                        onClick={() => {
                          if (!isSubmitting && replyContent.trim()) {
                            onSubmitReply(post.id, comment.id);
                          }
                        }}
                        className="px-4 py-1 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors duration-200"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={isSubmitting || !replyContent.trim()}
                      >
                        Send
                      </motion.button>
                      <motion.button
                        onClick={() => setReplyingToCommentId(null)}
                        className="px-4 py-1 text-gray-600 hover:text-gray-800 bg-gray-100 rounded-lg font-medium transition-colors duration-200"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Cancel
                      </motion.button>
                    </div>
                  </div>
                )}

                {comment.replies.length > 0 && (
                  <div className="mt-3 space-y-2 pl-6">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex items-start gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={
                              reply.avatar ||
                              "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg?height=32&width=32"
                            }
                            alt={reply.author}
                          />
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-gray-900 text-sm">
                              {reply.author || "Anonymous"}
                            </p>
                            {reply.userId === currentUserId && (
                              <span className="text-sm text-blue-500">
                                (Bạn)
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mb-1">
                            {reply.time}
                          </p>
                          {editingCommentId === reply.id ? (
                            <div>
                              <Textarea
                                value={editCommentContent}
                                onChange={(e) =>
                                  setEditCommentContent(e.target.value)
                                }
                                className="w-full p-2 border border-gray-200 rounded-lg resize-none focus:outline-none focus:border-blue-500 bg-gray-50 text-gray-800"
                                rows={2}
                              />
                              <div className="flex gap-2 mt-2">
                                <motion.button
                                  onClick={() => {
                                    if (
                                      !isSubmitting &&
                                      editCommentContent.trim()
                                    ) {
                                      handleUpdateComment(
                                        post.id,
                                        reply.id,
                                        editCommentContent
                                      );
                                    }
                                  }}
                                  className="px-4 py-1 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200"
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  disabled={
                                    isSubmitting || !editCommentContent.trim()
                                  }
                                >
                                  Lưu
                                </motion.button>
                                <motion.button
                                  onClick={() => setEditingCommentId(null)}
                                  className="px-4 py-1 text-gray-600 hover:text-gray-800 bg-gray-100 rounded-lg font-medium transition-colors duration-200"
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  Hủy
                                </motion.button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-gray-600 text-sm">
                              {reply.content}
                            </p>
                          )}
                          {isLoggedIn && reply.userId === currentUserId && (
                            <div className="flex gap-2 mt-2">
                              <motion.button
                                onClick={() => {
                                  setEditingCommentId(reply.id);
                                  setEditCommentContent(reply.content);
                                }}
                                className="text-green-500 hover:text-green-700 text-sm flex items-center gap-1"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                <Edit className="h-4 w-4" />
                                Sửa
                              </motion.button>
                              <motion.button
                                onClick={() =>
                                  handleDeleteComment(post.id, reply.id)
                                }
                                className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                disabled={isSubmitting}
                              >
                                <Trash className="h-4 w-4" />
                                Xóa
                              </motion.button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
