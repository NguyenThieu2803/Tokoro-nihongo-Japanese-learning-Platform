import { apiService } from "./api-config";


interface Learner {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    address: string | null;
    gender: boolean | null;
    city: string | null;
    country: string | null;
    phoneNumber: string | null;
    avatar: string;
  }

export const getAllLearner = async () => {
    try {
        const response = await apiService.get("/admin/manage-learner/all");
        return response.data;
    } catch (error) {
        console.error("Error fetching learners:", error);
        throw error;
    }
}
export const updateLearner = async (
    userId: string,
    updatedUser: Partial<Learner>,
    avatarFile?: File
): Promise<Learner> => {
    try {
        const formData = new FormData();
        
        formData.append(
            "user",
            new Blob([JSON.stringify(updatedUser)], { type: "application/json" })
        );
        
        if (avatarFile) {
            formData.append("avatar", avatarFile);
        }

        const response = await apiService.putFormData(
            `/admin/manage-learner/update/${userId}`,
            formData
        );

        console.log("Response from updateLearner:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error updating learner:", error);
        throw error;
    }
};


export const lockLearner = async (learnerId: string) => {
    try {
        const response = await apiService.post(
            `/admin/manage-learner/lock-learner?userId=${learnerId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error locking learner:", error);
        throw error;
    }
};
export const lockTeacher = async (teacherId: string) => {
    try {
        const response = await apiService.post(
            `/admin/manage-teacher/lock-teacher?userId=${teacherId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error locking teacher:", error);
        throw error;
    }
}
