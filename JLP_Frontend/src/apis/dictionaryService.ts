import { apiService } from "./api-config";

export const searchWord = async (keyword: string) => {
    try {
        const response = await apiService.get(`/dictionary/search`, {
            params: { keyword: keyword }
        });

        console.log("API Response:", response.data); // Log dữ liệu để kiểm tra
        return response.data;
    } catch (error) {
        console.error("Error fetching word:", error);
        return null;
    }
};
