import { apiService } from "./api-config";


export const fetchNews = async () => {
    const response = await apiService.get("/news");
    return response.data.result;
};
