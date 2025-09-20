import { apiService } from "./api-config";

export interface LearnerRoom {
    roomId: string;
    courseTitle: string;
    teacherName: string;
    teacherEmail: string;
    teacherId: string;
    endDate?: string;
}

export const getAllRoomsByLearner = async () => {
    const response = await apiService.get("/rooms/learner");
    return response.data;
}