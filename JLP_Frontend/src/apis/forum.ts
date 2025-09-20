// src/api/forum.ts
import { apiService } from "./api-config";

// get categories
export const getCategories = async () => {
    try {
        const response = await apiService.get("/forum/categorys");
        return response.data.result;
    } catch (error) {
        console.error("Lỗi khi lấy danh mục:", error);
        return null;
    }
};

// get all
export const getAllPosts = async () => {
    try {
        const response = await apiService.get("/forum/posts");
        console.log("getAllPosts", response.data.result);
        return response.data.result;
    } catch (error) {
        console.error("Lỗi khi lấy bài viết:", error);
        return null;
    }
};

// get my posts
export const getMyPosts = async () => {
    try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        if (!userInfo.userId) {
            throw new Error("Không tìm thấy userId trong localStorage");
        }

        const response = await apiService.post("/forum/my-posts", { userId: userInfo.userId });
        console.log("userInfo", userInfo.userId);
        console.log("myposst", response.data.result);
        return response.data.result;
    } catch (error) {
        console.error("Lỗi khi lấy bài viết của tôi:", error);
        return null;
    }
};

// get top posts
export const getTopPosts = async () => {
    try {
        const response = await apiService.get("/forum/top-posts");
        return response.data.result;
    } catch (error) {
        console.error("Lỗi khi lấy bài viết nổi bật:", error);
        return null;
    }
};

// up post
export const createPost = async (title: string, content: string, category: string, images: File[]) => {
    try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        if (!userInfo.userId) {
            throw new Error("Không tìm thấy userId trong localStorage");
        }

        const formData = new FormData();
        formData.append("title", title);
        formData.append("content", content);
        formData.append("category", category);
        formData.append("userId", userInfo.userId);

        images.forEach((image) => {
            formData.append("imageFile", image);
        });

        const response = await apiService.postFormData("/forum/create-post", formData);

        console.log("Create post response:", response.data);
        return response.data;
    } catch (error) {
        console.error("Lỗi khi tạo bài viết:", error);
        throw error;
    }
};

// Hàm xóa bài viết
export const deletePost = async (postId: number) => {
    try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        if (!userInfo.userId) {
            throw new Error("Không tìm thấy userId trong localStorage");
        }

        const response = await apiService.delete(`/forum/posts/${postId}`, {
            data: { userId: userInfo.userId }
        });

        console.log("Delete post response:", response.data);
        return response.data;
    } catch (error) {
        console.error("Lỗi khi xóa bài viết:", error);
        throw error;
    }
};

// update post
export const updatePost = async (
    postId: number,
    title: string,
    content: string,
    category: string,
    images: File[]
) => {
    try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        if (!userInfo.userId) {
            throw new Error("Không tìm thấy userId trong localStorage");
        }

        const formData = new FormData();
        formData.append("title", title);
        formData.append("content", content);
        formData.append("category", category);
        formData.append("userId", userInfo.userId);
        console.log("ccategory", category);
        images.forEach((image) => {
            formData.append("imageFile", image);
        });

        const response = await apiService.putFormData(`/forum/posts/${postId}`, formData);

        console.log("Update post response:", response.data);
        return response.data;
    } catch (error) {
        console.error("Lỗi khi chỉnh sửa bài viết:", error);
        throw error;
    }
};

// like post
export const likePost = async (postId: number) => {
    try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        if (!userInfo.userId) {
            throw new Error("Không tìm thấy userId trong localStorage");
        }

        const response = await apiService.post(
            `/forum/posts/${postId}/reactions?userId=${userInfo.userId}`,
            null
        );

        console.log("Like post response:", response.data);
        return response.data;
    } catch (error) {
        console.error("Lỗi khi like bài viết:", error);
        throw error;
    }
};

// unlike post
export const unlikePost = async (postId: number) => {
    try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        if (!userInfo.userId) {
            throw new Error("Không tìm thấy userId trong localStorage");
        }

        const response = await apiService.delete(
            `/forum/posts/${postId}/reactions?userId=${userInfo.userId}`
        );

        console.log("Unlike post response:", response.data);
        return response.data;
    } catch (error) {
        console.error("Lỗi khi bỏ like bài viết:", error);
        throw error;
    }
};

// get liked posts by user
export const getLikedPosts = async () => {
    try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        if (!userInfo.userId) {
            throw new Error("Không tìm thấy userId trong localStorage");
        }

        const response = await apiService.get(`/forum/posts/reactions`, {
            params: { userId: userInfo.userId }
        });

        console.log("Get liked posts response:", response.data);
        return response.data.result; // Trả về mảng các postId đã like
    } catch (error) {
        console.error("Lỗi khi lấy danh sách bài viết đã like:", error);
        return [];
    }
};

// get comments by post
export const getComments = async (postId: number) => {
    try {
        const response = await apiService.get(`/forum/posts/${postId}/comments`);
        return response.data.result;
    } catch (error) {
        console.error("Lỗi khi lấy danh sách bình luận:", error);
        return [];
    }
};

// add comment
export const addComment = async (postId: number, userId: string, content: string) => {
    try {
        const response = await apiService.post(
            `/forum/posts/${postId}/comments?userId=${userId}&content=${encodeURIComponent(content)}`,
            null
        );
        return response.data;
    } catch (error) {
        console.error("Lỗi khi thêm bình luận:", error);
        throw error;
    }
};

// delete comment
export const deleteComment = async (postId: number, commentId: number) => {
    try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        const response = await apiService.delete(
            `/forum/posts/${postId}/comments/${commentId}?userId=${userInfo.userId}`
        );
        return response.data;
    } catch (error) {
        console.error("Lỗi khi xóa bình luận:", error);
        throw error;
    }
};

// update comment
export const updateComment = async (postId: number, commentId: number, content: string) => {
    try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        const response = await apiService.put(
            `/forum/posts/${postId}/comments/${commentId}?userId=${userInfo.userId}&content=${encodeURIComponent(content)}`,
            null
        );
        return response.data;
    } catch (error) {
        console.error("Lỗi khi cập nhật bình luận:", error);
        throw error;
    }
};

// add reply
export const addReply = async (postId: number, parentCommentId: number, userId: string, content: string) => {
    try {
        const response = await apiService.post(
            `/forum/posts/${postId}/comments/${parentCommentId}/replies?userId=${userId}&content=${encodeURIComponent(content)}`,
            null
        );
        return response.data;
    } catch (error) {
        console.error("Lỗi khi thêm trả lời:", error);
        throw error;
    }
};