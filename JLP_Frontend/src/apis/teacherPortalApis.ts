/* eslint-disable @typescript-eslint/no-explicit-any */
import { apiService } from "./api-config"

// Manage all API calls related exam and question
export const getAllQuestions = async (page: number, limit: number) => {
    return apiService.get("/questions", { params: { page, limit } });
}

export const importQuestions = async (formData: FormData) => {
    return apiService.post("/questions/import", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  };

export const getExamById = async (examId: string) => {
    const response = await apiService.get(`/exams/${examId}`);
    return response.data;
}

export const getAllExams = async () => {
    const response = await apiService.get("/exams");
    return response.data;
}

export const getAllExamsByLearner = async (roomId: string) => {
    const response = await apiService.get(`/exams/learner/${roomId}`);
    return response.data;
}

export const updateQuestion = async (id: string, data: any) => {
    const response = await apiService.putFormData(`/questions/${id}`, data);
    return response.data;
}

export const getQuestionById = async (id: string) => {
    const response = await apiService.get(`/questions/${id}`);
    return response.data;
}

export const deleteQuestion = async (id: string) => {
    const response = await apiService.delete(`/questions/${id}`);
    return response.data;
}

export const getQuestionStats = async () => {
    const response = await apiService.get("/questions/stats");
    return response.data;
}

export const deleteExam = async (id: string) => {
    const response = await apiService.delete(`/exams/${id}`);
    return response.data;
}

export const createExam = async (data: any) => {
    const response = await apiService.post("/exams", data);
    return response.data;
}

export const generateExam = async (data: any) => {
    const response = await apiService.post("/exams/generate-exam", data);
    return response.data;
}

export const assignExamToStudents = async (roomId: string, data: any) => {
    const response = await apiService.post(`/exams/assign/${roomId}`, data);
    return response.data;
}

export const revokeExam = async (roomId: string, learnerId: string) => {
    const response = await apiService.delete(`/exams/revoke/${roomId}/${learnerId}`);
    return response.data;
}

export const getOverall = async (roomId: string) => {
    const response = await apiService.get(`/performance/overall/${roomId}`);
    return response.data;
}

export const getKeyMetrics = async (roomId: string) => {
    const response = await apiService.get(`/performance/key-metrics/${roomId}`);
    return response.data;
}

export const getStrengthAndWeakmess = async (roomId: string) => {
    const response = await apiService.get(`/performance/strengths-weaknesses/${roomId}`);
    return response.data;
}

export const getResults = async (roomId: string) => {
    const response = await apiService.get(`/learner/exams/${roomId}/submissions`);
    return response.data;
}

// Manage all API calls related to students and rooms
export const getAllRoomsByTeacher = async () => {
    const response = await apiService.get("/rooms/teacher");
    return response.data;
}

export const getRoomById = async (roomId: string) => {
    const response = await apiService.get(`/rooms/${roomId}`);
    return response.data;
}

export const getMeetings = async (roomId: string) => {
    const response = await apiService.get(`/rooms/meetings/${roomId}`);
    return response.data;
}

export const createCourse = async (formData: FormData) => {
        const response = await apiService.postFormData("/courses", formData);
        return response.data;
};

export const updateCourse = async (formData: FormData) => {
    const response = await apiService.putFormData("/courses", formData);
    return response.data;
};

export const getAllCourses = async () => {
    const response = await apiService.get("/courses");
    return response.data;
}

export const getCourseById = async (courseId: string) => {
    const response = await apiService.get(`/courses/${courseId}`);
    return response.data;
}

export const deleteCourse = async (courseId: string) => {
    const response = await apiService.delete(`/courses/${courseId}`);
    return response.data;
}

// Resourses tab apis
export const getAllResources = async (roomId: string) => {
    const response = await apiService.get(`/resources/${roomId}`);
    return response.data;
}

export const uploadReources = async (roomId: string, data: any) => {
    const response = await apiService.postFormData(`/resources/${roomId}`, data);
    return response.data;
}

export const deleteResource = async (resourceId: string) => {
    const response = await apiService.delete(`/resources/${resourceId}`);
    return response.data;
}

export const getScheduleByTeacher = async (userId: string) => {
    const response = await apiService.get(`/schedules/teacher/${userId}`);
    return response.data;
}

export const getScheduleByLearner = async (userId: string) => {
    const response = await apiService.get(`/schedules/learner/${userId}`);
    return response.data;
}