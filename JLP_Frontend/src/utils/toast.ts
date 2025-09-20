import { toast, type ToastOptions } from "react-toastify";

const defaultToastOptions: ToastOptions = {
  position: "top-right",
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
};

// Hàm hiển thị toast lỗi
export const showErrorToast = (message: string, options?: ToastOptions) => {
  toast.error(message, { ...defaultToastOptions, ...options });
};

// Hàm hiển thị toast thành công
export const showSuccessToast = (message: string, options?: ToastOptions) => {
  toast.success(message, { ...defaultToastOptions, ...options });
};

// Hàm hiển thị toast cảnh báo
export const showWarningToast = (message: string, options?: ToastOptions) => {
  toast.warning(message, { ...defaultToastOptions, ...options });
};

// Hàm hiển thị toast thông tin
export const showInfoToast = (message: string, options?: ToastOptions) => {
  toast.info(message, { ...defaultToastOptions, ...options });
};

// Hàm hiển thị toast xác nhận
export const showConfirmationToast = (
  message: string,
  onConfirm: () => void,
  onCancel?: () => void
) => {
  if (window.confirm(message)) {
    onConfirm();
  } else {
    onCancel?.();
  }
};

// Ví dụ sử dụng khi xóa bài viết
export const handleDeletePost = (
  postId: number,
  setUserPosts: React.Dispatch<React.SetStateAction<{ id: number }[]>>
) => {
  showConfirmationToast(
    "Bạn có chắc muốn xóa bài viết này?",
    () => {
      deletePost(postId, setUserPosts);
      showSuccessToast("Đã xóa bài viết thành công!");
    },
    () => {
      showInfoToast("Đã hủy thao tác xóa");
    }
  );
};

// Hàm xóa bài viết
const deletePost = (
  postId: number,
  setUserPosts: React.Dispatch<React.SetStateAction<{ id: number }[]>>
) => {
  setUserPosts((prev) => prev.filter((post) => post.id !== postId));
};
