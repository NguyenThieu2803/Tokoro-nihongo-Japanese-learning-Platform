import { useState, useEffect } from "react";
import { Avatar } from "../../components/ui/avatar";
import { motion } from "framer-motion";
import { ErrorBoundary } from "./ErrorBoundary";

interface User {
  id: string;
  username: string;
  avatar?: string;
}

interface PostInputProps {
  onOpenModal: () => void;
}

export function PostInput({ onOpenModal }: PostInputProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);

  const placeholderText = user
    ? "Share what you're thinking..."
    : "Please log in to share your thoughts...";

  useEffect(() => {
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
      try {
        const parsedUserInfo = JSON.parse(userInfo);
        setUser({
          id: parsedUserInfo.userId ?? "",
          username: parsedUserInfo.username || "Người dùng",
          avatar:
            parsedUserInfo.avatar ||
            "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg",
        });
      } catch (error) {
        console.error("Error parsing userInfo:", error);
        setUser(null);
      }
    }
  }, []);

  useEffect(() => {
    let typingInterval: NodeJS.Timeout | null = null;
    let resetTimeout: NodeJS.Timeout | null = null;

    const startTyping = () => {
      typingInterval = setInterval(() => {
        setCurrentIndex((prevIndex) => {
          if (prevIndex < placeholderText.length) {
            setDisplayedText(placeholderText.slice(0, prevIndex + 1));
            return prevIndex + 1;
          } else {
            setIsTyping(false);
            return prevIndex;
          }
        });
      }, 100);
    };

    if (isTyping) {
      startTyping();
    } else {
      resetTimeout = setTimeout(() => {
        setDisplayedText("");
        setCurrentIndex(0);
        setIsTyping(true);
      }, 1000);
    }

    return () => {
      if (typingInterval) clearInterval(typingInterval);
      if (resetTimeout) clearTimeout(resetTimeout);
    };
  }, [isTyping, placeholderText]);

  return (
    <motion.div
      className="flex items-center gap-3 mb-6 bg-gray-100 rounded-lg p-3 shadow-sm"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {user && (
        <Avatar
          className="h-10 w-10"
          src={user.avatar}
          alt={user.username}
          fallback={user.username?.charAt(0)}
        />
      )}

      <ErrorBoundary>
        <div
          className="flex-1 text-gray-600 cursor-pointer intro"
          onClick={onOpenModal}
        >
          {displayedText}
          {isTyping && currentIndex < placeholderText.length && (
            <span className="animate-blink">|</span>
          )}
          {/* Thêm key cho phần tử này nếu cần */}
        </div>
      </ErrorBoundary>

      {/* Nút tạo bài viết mới */}

      {user && (
        <motion.button
          onClick={onOpenModal}
          className="rounded-full bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 font-medium shadow-md"
          whileHover={{
            scale: 1.05,
            boxShadow: "0 4px 15px rgba(255, 149, 0, 0.4)",
          }}
          whileTap={{ scale: 0.95 }}
        >
          New Post
        </motion.button>
      )}
    </motion.div>
  );
}
