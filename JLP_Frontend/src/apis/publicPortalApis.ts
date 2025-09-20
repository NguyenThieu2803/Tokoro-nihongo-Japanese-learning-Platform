/* eslint-disable @typescript-eslint/no-explicit-any */
import { apiService } from "./api-config";

export const getAllExpertises = async () => {
    const response = await apiService.get("/teachers/expertises");
    return response.data;
}

export const getAllTeachers = async () => {
    const response = await apiService.get("/teachers");
    return response.data;
}

export const getTeacherById = async (id: string) => {
    const response = await apiService.get(`/teachers/${id}`);
    return response.data;
}

// Apis for feedbacks
export const getAllFeedbackByTeacherId = async (id: string) => {
    const response = await apiService.get(`/feedbacks/teacher/${id}`);
    return response.data;
}

export const getAllFeedbacksFromLearner = async (roomId: string) => {
    const response = await apiService.get(`/feedbacks/learner/${roomId}`);
    return response.data;
}

export const createFeedback = async (data: any, roomId: string) => {
    const response = await apiService.post(`/feedbacks/${roomId}`, data);
    return response.data;
}

export const updateFeedback = async (id: string, data: any) => {
    const response = await apiService.put(`/feedbacks/${id}`, data);
    return response.data;
}

export const deleteFeedback = async (id: string) => {
    const response = await apiService.delete(`/feedbacks/${id}`);
    return response.data;
}

export const getAllFeedbacks = async () => {
    const response = await apiService.get("/feedbacks");
    return response.data;
}

// Get all news
export const getAllNews = async () => {
    const response = await apiService.get("/news");
    return response.data;
}

export const getScheduleInfo = async (scheduleId: string) => {
    const response = await apiService.get(`/schedules/meeting/end-time/${scheduleId}`);
    return response.data;
}

export const verifyMeeting = async (scheduleId: string) => {
    const response = await apiService.get(`/schedules/meeting/verify/${scheduleId}`);
    return response.data;
}