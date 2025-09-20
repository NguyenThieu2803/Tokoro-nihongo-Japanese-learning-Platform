/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";


export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Thêm interceptor để xử lý lỗi và response nếu cần
// interceptors là bộ xử lý trung gian giữa request trước khi gửi đi và response sau khi nhận về
// interceptors.request.use() sẽ được gọi trước khi request được gửi đi
// interceptors.response.use() sẽ được gọi sau khi request đã được xử lý xong
let isRefreshing = false;
let failedRequests: ((token: string) => void)[] = [];

const refreshToken = async () => {
  try {
    const response = await apiClient.post('/auth/refresh');
    const data = response.data;

    console.log("Token refreshed successfully:", data);

    // Cập nhật token mới cho tất cả request
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${data.result.accessToken}`;

    failedRequests.forEach((callback) => callback(data.result.accessToken));
    failedRequests = [];

    return data.result.accessToken;
  } catch (error) {
    console.error('Failed to refresh token:', error);
    throw error;
  }
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      // Đánh dấu là đã thử lại để tránh vòng lặp vô hạn
      originalRequest._retry = true;

      if (!isRefreshing) {
        isRefreshing = true;

        try {
          const newToken = await refreshToken();
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        } catch (refreshError) {
          console.error("Redirecting to login due to refresh failure");
          window.location.href = '/login';
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      } else {
        // Nếu đang refresh, xếp vào queue và đợi đến khi refresh xong
        return new Promise((resolve) => {
          failedRequests.push((newToken: string) => {
            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
            resolve(apiClient(originalRequest));
          });
        });
      }
    }
    // check khóa
    if (error.response?.status === 403) {
      if (window.location.pathname !== '/login') {
        localStorage.clear();
        document.cookie.split(";").forEach((c) => {
          const cookieName = c.split("=")[0].trim();
          document.cookie = `${cookieName}=;expires=${new Date(0).toUTCString()};path=/`;
        });
        window.location.href = '/login';
      }
    }


    return Promise.reject(error);
  }
);


//hàm này để gọi RESTful API nha ae :))
//endpoint: string là đường dẫn API
//config: object là các cài đặt khác như headers, params, data, ...
//data: object là dữ liệu gửi lên server
//Ví dụ: apiService.get('/users', {params: {page: 1, limit: 10}})
export const apiService = {
  get: (endpoint: string, config = {}) => apiClient.get(endpoint, config),
  post: (endpoint: string, data: any = undefined, config = {}) => apiClient.post(endpoint, data, config),
  put: (endpoint: string, data: any = undefined, config = {}) => apiClient.put(endpoint, data, config),
  delete: (endpoint: string, config = {}) => apiClient.delete(endpoint, config),

  // Hàm đặc biệt cho form data
  putFormData: (endpoint: string, formData: FormData, config: { headers?: any } = {}) => {
    return apiClient.put(endpoint, formData, {
      ...config,
      headers: {
        ...config.headers,
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  postFormData: (endpoint: string, formData: FormData, config: { headers?: any } = {}) => {
    return apiClient.post(endpoint, formData, {
      ...config,
      headers: {
        ...config.headers,
        'Content-Type': 'multipart/form-data',
      },
    });
  }
};


export interface APIResponse<T = any> {
  success: boolean;
  message: string;
  result: T;
}