import { apiService } from "./api-config";

export const getAllHolidays = async () => {
    try {
        const response = await apiService.get("/holidays");
        return response.data;
    } catch (error) {
        console.error("Error fetching holidays:", error);
        throw error;
    }
}

export const createHoliday = async (holidayData: any) => {
    try {
        const response = await apiService.post("/holidays", holidayData);
        return response.data;
    } catch (error) {
        console.error("Error creating holiday:", error);
        throw error;
    }
}
    
export const updateHoliday = async (holidayId: string, holidayData: any) => {
    try {
        const response = await apiService.put(`/holidays/${holidayId}`, holidayData);
        return response.data;
    } catch (error) {
        console.error("Error updating holiday:", error);
        throw error;
    }
}

export const deleteHoliday = async (holidayId: string) => {
    try {
        const response = await apiService.delete(`/holidays/${holidayId}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting holiday:", error);
        throw error;
    }
}

export const getHolidayById = async (holidayId: string) => {
    try {
        const response = await apiService.get(`/holidays/${holidayId}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching holiday by ID:", error);
        throw error;
    }
}