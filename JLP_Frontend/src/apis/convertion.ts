import { apiService } from "./api-config";


export const convertToKatakana = async (input: string): Promise<string> => {
  try {
    const response = await apiService.get(`convert/katakana?q=${input}`);
    return response.data; 
   
  } catch (error) {
    console.error("Error fetching Katakana:", error);
    return "";
  }
};
