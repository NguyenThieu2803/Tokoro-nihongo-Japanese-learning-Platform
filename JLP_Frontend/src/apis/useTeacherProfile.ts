import { apiService } from "./api-config";

// Định nghĩa các interface cho dữ liệu
export interface Expertise {
  name: string
  displayName: string
  id?: string // nếu có id
}


export interface TeacherProfile {
  avatarUrl: string | undefined;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | undefined;
  address: string | undefined;
  country: string | undefined;
  gender: boolean | undefined;
  level: {
    levelId: string;
    name: string;
  } | undefined;
  idCardImages: string[];
  certificateImages: string[];
  videoUrl: string | undefined;
  description: string | undefined;
  status: string;
  expertises: Expertise[];
}

export interface TeacherDocumentsUpdateRequest {
  idCardImages?: File[];
  certificateImages?: File[];
  idCardImagesToDelete?: string[];
  certificateImagesToDelete?: string[];
}

export interface TeacherProfileUpdateRequest {
  avatarFile?: File;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  address?: string;
  country?: string;
  gender?: boolean;
  videoFile?: File;
  description?: string;
}

export interface APIResponse<T = any> {
  status: string;
  error: string;
  success: boolean;
  message: string;
  result: T;
}

// Hàm 1: Lấy thông tin hồ sơ giáo viên
export const getTeacherProfile = async (): Promise<APIResponse<TeacherProfile>> => {
  try {
    const response = await apiService.get("/profile/teacher");
    return response.data;
  } catch (error) {
    console.error("Error fetching teacher profile:", error);
    throw error;
  }
};

// Hàm 2: Cập nhật tài liệu (CMND/CCCD, chứng chỉ, và danh sách ảnh cần xóa)
export const updateTeacherDocuments = async (
  updateRequest: TeacherDocumentsUpdateRequest
): Promise<APIResponse<TeacherProfile>> => {
  const formData = new FormData();

  // Add idCardImages to FormData
  if (updateRequest.idCardImages && updateRequest.idCardImages.length > 0) {
    updateRequest.idCardImages.forEach((file) => {
      formData.append(`idCardImages`, file);
    });
  }

  // Add certificateImages to FormData
  if (updateRequest.certificateImages && updateRequest.certificateImages.length > 0) {
    updateRequest.certificateImages.forEach((file) => {
      formData.append(`certificateImages`, file);
    });
  }

  // Add images to delete
  if (updateRequest.idCardImagesToDelete && updateRequest.idCardImagesToDelete.length > 0) {
    formData.append("idCardImagesToDelete", JSON.stringify(updateRequest.idCardImagesToDelete));
  }

  if (updateRequest.certificateImagesToDelete && updateRequest.certificateImagesToDelete.length > 0) {
    formData.append("certificateImagesToDelete", JSON.stringify(updateRequest.certificateImagesToDelete));
  }

  try {
    const response = await apiService.putFormData("/profile/teacher/documents", formData);
    return response.data;
  } catch (error) {
    console.error("Error updating teacher documents:", error);
    throw error;
  }
};

// Hàm 3: Cập nhật thông tin cá nhân giáo viên (bao gồm avatar và video)
export const updateTeacherProfile = async (
  updateRequest: TeacherProfileUpdateRequest
): Promise<APIResponse<TeacherProfile>> => {
  const formData = new FormData();

  if (updateRequest.avatarFile) {
    formData.append("avatarFile", updateRequest.avatarFile);
  }
  if (updateRequest.firstName) {
    formData.append("firstName", updateRequest.firstName);
  }
  if (updateRequest.lastName) {
    formData.append("lastName", updateRequest.lastName);
  }
  if (updateRequest.phoneNumber) {
    formData.append("phoneNumber", updateRequest.phoneNumber);
  }
  if (updateRequest.address) {
    formData.append("address", updateRequest.address);
  }
  if (updateRequest.country) {
    formData.append("country", updateRequest.country);
  }
  if (updateRequest.gender !== undefined) {
    formData.append("gender", String(updateRequest.gender));
  }
  if (updateRequest.videoFile !== undefined) {
    if (updateRequest.videoFile) {
      formData.append("videoFile", updateRequest.videoFile);
    } else {
      formData.append("videoFile", ""); // Gửi chuỗi rỗng để báo backend xóa video
    }
  }
  if (updateRequest.description) {
    formData.append("description", updateRequest.description);
  }

  try {
    const response = await apiService.putFormData("/profile/teacher", formData);
    return response.data;
  } catch (error) {
    console.error("Error updating teacher profile:", error);
    throw error;
  }
};

// Hàm 4: Lấy danh sách chuyên môn có sẵn
export const getAllExpertise = async (): Promise<APIResponse<Expertise[]>> => {
  try {
    const response = await apiService.get("/teachers/expertises");

    if (response.data.success && response.data.result) {
      // Map the response to Expertise[] format
      const expertiseList: Expertise[] = Object.entries(response.data.result).map(([name, displayName], index) => ({
        id: String(index + 1), // Generate a temporary id since the API doesn't provide one
        name,
        displayName: displayName as string,
      }));
      return {
        ...response.data,
        result: expertiseList,
      };
    }

    throw new Error(response.data.message || "Failed to fetch expertise list");
  } catch (error) {
    console.error("Error fetching expertise list:", error);
    throw error;
  }
};

// Hàm 5: Cập nhật danh sách chuyên môn
export const updateTeacherExpertise = async (expertises: any) => {
  try {
    const response = await apiService.put("/teacher/expertises", { expertises });
    return response.data;
  } catch (error) {
    console.error("Error updating teacher expertise:", error);
    throw error;
  }
};

// Hàm 6: Lấy danh sách chuyên môn của giáo viên
export const getExpertisesByTeacher = async () => {
  try {
    const response = await apiService.get("/teacher/expertises");
    return response.data;
  } catch (error) {
    console.error("Error fetching teacher expertise:", error);
    throw error;
  }
};