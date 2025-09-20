"use client";
import { Heart, MessageCircle, Share2 } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { motion } from "framer-motion";

interface PostCardProps {
  post: {
    id: number;
    category: string;
    title: string;
    author: string;
    authorInitials: string;
    avatar: string | null;
    time: string;
    likes: number;
    comments: number;
    tags?: string[];
    image?: string | null;
    content: string;
  };
  likedPosts: Record<number, boolean>;
  toggleLike: (postId: number) => void;
  handleViewPost: (postId: number) => void;
}

export function PostCard({
  post,
  likedPosts,
  toggleLike,
  handleViewPost,
}: PostCardProps) {
  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.4, ease: "easeOut" },
    },
  };

  return (
    <motion.div
      className="bg-white rounded-xl p-5 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-row gap-4"
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ scale: 1.02, boxShadow: "0 10px 20px rgba(0, 0, 0, 0.1)" }}
      onClick={() => handleViewPost(post.id)}
    >
      {/* Phần nội dung bên trái */}
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="h-10 w-10">
            <AvatarImage
              src={post.avatar || "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"}
              alt={post.author}
            />
            <AvatarFallback>{post.authorInitials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-gray-800">{post.author}</p>
            <p className="text-sm text-gray-500">{post.time}</p>
          </div>
        </div>

        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
          {post.title}
        </h3>
        <p className="text-gray-600 mb-2 line-clamp-3">{post.content}</p>

        <div className="flex gap-2 text-sm text-gray-500 mb-4">
          {post.category && (
            <span className="hover:underline cursor-pointer">
              {post.category}
            </span>
          )}
          {post.tags && post.tags.length > 0 && (
            <>
              {post.tags.map((tag, index) => (
                <span key={index} className="hover:underline cursor-pointer">
                  {tag}
                  {index < (post.tags ?? []).length - 1 && ", "}
                </span>
              ))}
            </>
          )}
        </div>

        <div className="flex items-center gap-2 text-gray-500">
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              toggleLike(post.id);
            }}
            className={`flex items-center gap-1 ${likedPosts[post.id] ? "text-red-500" : "text-gray-500"
              } hover:text-red-500 transition-colors duration-200`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Heart
              className={`h-5 w-5 ${likedPosts[post.id] ? "fill-current" : ""}`}
            />
            <span>{post.likes.toLocaleString()} Like</span>
          </motion.button>
          <button className="flex items-center gap-1 hover:text-blue-500 transition-colors duration-200">
            <MessageCircle className="h-5 w-5" />
            <span>{post.comments.toLocaleString()} Comment</span>
          </button>
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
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
      </div>

      {/* Phần hình ảnh bên phải */}
      {post.image && (
        <div className="w-1/3 flex-shrink-0">
          <div className="rounded-lg overflow-hidden">
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-32 object-cover"
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
