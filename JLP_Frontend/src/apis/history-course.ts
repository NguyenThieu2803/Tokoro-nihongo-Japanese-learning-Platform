import { apiService } from "./api-config"

export const getHistoryCourse = async () => {
  try {
    const response = await apiService.get("courses/history-course")
    console.log("lOG API call response:", response.data)
    return response.data
  } catch (error) {
    console.error("Error in API call:", error)
    throw error
  }
}