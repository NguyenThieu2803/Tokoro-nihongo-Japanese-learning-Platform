import { useState } from "react";
import { Heart, MessageCircle, Edit, Trash, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
    avatar: string | null; // Đã cập nhật kiểu để nhận avatarUrl
}

interface TopPost {
    id: number;
    title: string;
    likes: number;
    comments: number;
    image: string;
}

interface SidebarProps {
    isLoggedIn: boolean;
    userPosts: UserPost[];
    topPosts: TopPost[];
    handleEditPost: (postId: number) => void;
    handleDeletePost: (postId: number) => void;
    handleViewPost: (postId: number) => void;
}

export function Sidebar({ isLoggedIn, userPosts, topPosts, handleEditPost, handleDeletePost, handleViewPost }: SidebarProps) {
    const [showMyPosts, setShowMyPosts] = useState(false);

    const postVariants = {
        hidden: { opacity: 0, y: 20, scale: 0.95 },
        visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: "easeOut" } },
    };

    const shortenTitle = (title: string) => {
        const words = title.split(" ");
        if (words.length > 7) {
            return words.slice(0, 7).join(" ") + "...";
        }
        return title;
    };

    return (
        <div className="w-80 hidden lg:block ml-4 space-y-6">
            {isLoggedIn ? (
                <>
                    <motion.div
                        className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-5 shadow-lg border border-gray-100 sticky top-4"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                    >
                        <motion.button
                            onClick={() => setShowMyPosts(!showMyPosts)}
                            className="w-full text-left text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.3, delay: 0.2 }}>
                                📝
                            </motion.span>
                            My Post
                            <span>{showMyPosts ? "▲" : "▼"}</span>
                        </motion.button>

                        <AnimatePresence>
                            {showMyPosts && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="overflow-hidden"
                                >
                                    {userPosts.length === 0 ? (
                                        <p className="text-sm text-gray-500 italic">You don't have any posts yet.</p>
                                    ) : (
                                        <div className="space-y-4 max-h-[300px] overflow-y-auto hide-scrollbar">
                                            {userPosts.map((post) => (
                                                <motion.div
                                                    key={post.id}
                                                    className="flex items-center gap-3 p-3 rounded-lg bg-white shadow-sm hover:bg-gray-100 transition-all duration-300 relative cursor-pointer"
                                                    variants={postVariants}
                                                    initial="hidden"
                                                    animate="visible"
                                                    whileHover={{ scale: 1.02, boxShadow: "0 4px 15px rgba(0, 0, 0, 0.05)" }}
                                                    onClick={() => handleViewPost(post.id)}
                                                >
                                                    {post.image && (
                                                        <div className="w-12 h-12 rounded-md overflow-hidden flex-shrink-0">
                                                            <img
                                                                src={post.image || "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"}
                                                                alt={post.title}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        </div>
                                                    )}
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium text-gray-800 line-clamp-2">
                                                            {shortenTitle(post.title)}
                                                        </p>
                                                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                                            <Heart className="w-4 h-4" />
                                                            <span>{post.likes.toLocaleString()} Like</span>
                                                            <span>•</span>
                                                            <MessageCircle className="w-4 h-4" />
                                                            <span>{post.comments.toLocaleString()} Comment</span>
                                                        </div>
                                                    </div>
                                                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col gap-2">
                                                        <motion.button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleEditPost(post.id);
                                                            }}
                                                            className="text-blue-500 hover:text-blue-700 p-1 rounded-full bg-blue-50"
                                                            whileHover={{ scale: 1.2, rotate: 10 }}
                                                            whileTap={{ scale: 0.9 }}
                                                            title="Chỉnh sửa"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </motion.button>
                                                        <motion.button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDeletePost(post.id);
                                                            }}
                                                            className="text-red-500 hover:text-red-700 p-1 rounded-full bg-red-50"
                                                            whileHover={{ scale: 1.2, rotate: -10 }}
                                                            whileTap={{ scale: 0.9 }}
                                                            title="Xóa"
                                                        >
                                                            <Trash className="h-4 w-4" />
                                                        </motion.button>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    <motion.div
                        className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-5 shadow-lg border border-gray-100 mt-6"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
                    >
                        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <TrendingUp className="w-6 h-6 text-blue-500" />
                            Top 5 Hot Posts
                        </h3>
                        <div className="space-y-4 max-h-[300px] overflow-y-auto hide-scrollbar">
                            {topPosts && topPosts.length > 0 ? (
                                topPosts.map((post) => (
                                    <motion.div
                                        key={post.id}
                                        className="flex items-center gap-3 p-3 rounded-lg bg-white shadow-sm hover:bg-gray-100 transition-all duration-300"
                                        variants={postVariants}
                                        initial="hidden"
                                        animate="visible"
                                        whileHover={{ scale: 1.02, boxShadow: "0 4px 15px rgba(0, 0, 0, 0.05)" }}
                                    >
                                        <div className="w-12 h-12 rounded-md overflow-hidden flex-shrink-0">
                                            <img
                                                src={post.image || "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"}
                                                alt={post.title}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-800 line-clamp-2">{post.title}</p>
                                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                                <Heart className="w-4 h-4" />
                                                <span>{post.likes.toLocaleString()} Like</span>
                                                <span>•</span>
                                                <MessageCircle className="w-4 h-4" />
                                                <span>{post.comments.toLocaleString()} Comment</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500 italic">No hot posts available.</p>
                            )}
                        </div>
                    </motion.div>
                </>
            ) : (
                <motion.div
                    className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-5 shadow-lg border border-gray-100 sticky top-4"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                >
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <TrendingUp className="w-6 h-6 text-blue-500" />
                        Top 5 Hot Posts
                    </h3>
                    <div className="space-y-4 max-h-[300px] overflow-y-auto hide-scrollbar">
                        {topPosts && topPosts.length > 0 ? (
                            topPosts.map((post) => (
                                <motion.div
                                    key={post.id}
                                    className="flex items-center gap-3 p-3 rounded-lg bg-white shadow-sm hover:bg-gray-100 transition-all duration-300"
                                    variants={postVariants}
                                    initial="hidden"
                                    animate="visible"
                                    whileHover={{ scale: 1.02, boxShadow: "0 4px 15px rgba(0, 0, 0, 0.05)" }}
                                >
                                    <div className="w-12 h-12 rounded-md overflow-hidden flex-shrink-0">
                                        <img
                                            src={post.image || "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"}
                                            alt={post.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-800 line-clamp-2">{post.title}</p>
                                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                            <Heart className="w-4 h-4" />
                                            <span>{post.likes.toLocaleString()} Like</span>
                                            <span>•</span>
                                            <MessageCircle className="w-4 h-4" />
                                            <span>{post.comments.toLocaleString()} Commnent</span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <p className="text-sm text-gray-500 italic">No hot posts available.</p>
                        )}
                    </div>
                </motion.div>
            )}
        </div>
    );
}