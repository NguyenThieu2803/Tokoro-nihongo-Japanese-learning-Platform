import { useRef, useEffect, useState } from "react";
import { ImageIcon } from "lucide-react";
import { Avatar, AvatarImage } from "../../components/ui/avatar";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { Select } from "@headlessui/react";

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  postTitle: string;
  setPostTitle: (title: string) => void;
  postContent: string;
  setPostContent: (content: string) => void;
  selectedImages: File[];
  setSelectedImages: (images: File[]) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  categories: string[];
  isEditing?: boolean;
  existingImage?: string;
  onRemoveExistingImage?: () => void;
}

export function CreatePostModal({
  isOpen,
  onClose,
  onSubmit,
  postTitle,
  setPostTitle,
  postContent,
  setPostContent,
  selectedImages,
  setSelectedImages,
  selectedCategory,
  setSelectedCategory,
  categories,
  isEditing = false,
  existingImage,
  onRemoveExistingImage,
}: CreatePostModalProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showExistingImage, setShowExistingImage] = useState(
    !!existingImage && selectedImages.length === 0
  );
  const [hasRemovedExistingImage, setHasRemovedExistingImage] = useState(false);

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.3, ease: "easeOut" },
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      transition: { duration: 0.2, ease: "easeIn" },
    },
  };

  useEffect(() => {
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
      const parsedUserInfo = JSON.parse(userInfo);
      if (!parsedUserInfo.avatar || parsedUserInfo.avatar.trim() === "") {
        parsedUserInfo.avatar =
          "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg";
      }
    }
  }, []);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [postContent]);

  useEffect(() => {
    if (isOpen && !hasRemovedExistingImage) {
      setShowExistingImage(!!existingImage && selectedImages.length === 0);
    }
  }, [isOpen, existingImage, selectedImages, hasRemovedExistingImage]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const validImageTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        "image/bmp",
      ];
      const validImages = filesArray.filter((file) =>
        validImageTypes.includes(file.type)
      );

      if (validImages.length < filesArray.length) {
        toast.warning(
          "Chỉ chấp nhận các file ảnh có định dạng JPEG, PNG, GIF, BMP hoặc WebP",
          {
            position: "top-center",
            autoClose: 3000,
          }
        );
      }
      if (validImages.length > 0) {
        setSelectedImages(validImages);
        setShowExistingImage(false);
        setHasRemovedExistingImage(false);
      }
    }
  };

  const removeExistingImage = () => {
    setSelectedImages([]);
    setShowExistingImage(false);
    setHasRemovedExistingImage(true);
    if (onRemoveExistingImage) onRemoveExistingImage();
  };

  if (!isOpen) return null;

  const userInfo = localStorage.getItem("userInfo");
  const parsedUserInfo = userInfo
    ? JSON.parse(userInfo)
    : {
      fullName: "Tri Le",
      avatar:
        "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg",
    };
  const avatarUrl =
    parsedUserInfo.avatar ||
    "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg";
  const username = parsedUserInfo.fullName || "Tri Le";

  return (
    <motion.div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="bg-white rounded-lg w-full max-w-3xl shadow-xl overflow-hidden flex flex-col max-h-[80vh]"
      >
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium text-gray-800">
              {isEditing ? "Edit Post" : "Create Post"}
            </h2>
            <motion.button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1 rounded-full"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              ✕
            </motion.button>
          </div>
        </div>
        <div className="p-4 flex-1 overflow-y-auto">
          <motion.div
            className="mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Avatar className="h-10 w-10">
                <AvatarImage src={avatarUrl} alt={username} />
              </Avatar>
              <span className="font-medium text-gray-800">{username}</span>
            </div>
            <input
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 bg-gray-50 text-gray-800 placeholder:text-gray-400 text-lg transition-all duration-200 mb-3"
              placeholder="Post title"
            />
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 bg-gray-50 text-gray-800 mb-3"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
            <textarea
              ref={textareaRef}
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              className="w-full p-2 border border-gray-200 rounded-lg resize-none focus:outline-none focus:border-blue-500 bg-gray-50 text-gray-800 placeholder:text-gray-400 max-h-[200px] overflow-y-auto"
              placeholder="What's on your mind? Share with everyone!"
            />
          </motion.div>

          {isEditing &&
            showExistingImage &&
            existingImage &&
            !hasRemovedExistingImage && (
              <motion.div
                className="mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <p className="text-gray-600 mb-2">Image:</p>
                <div className="relative w-20 h-20">
                  <img
                    src={existingImage}
                    alt="Current post image"
                    className="w-full h-full object-cover rounded-lg shadow-sm"
                  />
                  <motion.button
                    onClick={removeExistingImage}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full h-5 w-5 flex items-center justify-center"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    ✕
                  </motion.button>
                </div>
              </motion.div>
            )}

          <motion.div
            className="mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label className="flex items-center gap-2 cursor-pointer text-gray-600 hover:text-blue-500 transition-colors duration-200">
              <ImageIcon className="h-5 w-5" />
              <span>Image</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
            {selectedImages.length > 0 && (
              <motion.div
                className="mt-3 grid grid-cols-4 gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                {selectedImages.map((file, index) => (
                  <motion.div
                    key={index}
                    className="relative group"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Preview ${index}`}
                      className="h-20 w-full object-cover rounded-lg shadow-sm"
                    />
                    <motion.button
                      onClick={() => {
                        const newImages = [...selectedImages];
                        newImages.splice(index, 1);
                        setSelectedImages(newImages);
                      }}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full h-5 w-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      ✕
                    </motion.button>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </motion.div>
        </div>

        <motion.div
          className="p-4 border-t border-gray-200 bg-white flex justify-end gap-2 sticky bottom-0"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <motion.button
            onClick={onClose}
            className="px-4 py-1 text-gray-600 hover:text-gray-800 bg-gray-100 rounded-lg font-medium transition-colors duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Cancel
          </motion.button>
          <motion.button
            onClick={onSubmit}
            className="px-4 py-1 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors duration-200 shadow-md"
            whileHover={{
              scale: 1.05,
              boxShadow: "0 4px 15px rgba(0, 102, 255, 0.4)",
            }}
            whileTap={{ scale: 0.95 }}
            disabled={
              !postTitle.trim() ||
              (!postContent.trim() &&
                selectedImages.length === 0 &&
                !existingImage)
            }
          >
            {isEditing ? "Update" : "Create"}
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
