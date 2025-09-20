import { apiService } from "./api-config"

export const submitRequestToBecomeTeacher = async (cccdFiles: File[], certificateFiles: File[]) => {
  try {
    const formData = new FormData()
    cccdFiles.forEach((file) => formData.append("cccd", file))
    certificateFiles.forEach((file) => formData.append("certificate", file))

    const response = await apiService.postFormData("role-change-request/submit", formData)
    console.log("API call response:", response.data)
    return response.data
  } catch (error) {
    console.error("Error in API call:", error)
    throw error
  }
}

export const getListRequestToBecomeTeacher = async () => {
  try {
    const response = await apiService.get("role-change-request/list")
    console.log("API call response:", response.data)
    return response.data
  } catch (error) {
    console.error("Error in API call:", error)
    throw error
  }
}

export const approveRequestToBecomeTeacher = async (teacherId: string) => {
  try {
    const response = await apiService.put(`role-change-request/review/${teacherId}`, { status: "APPROVED" })
    console.log("API call response:", response.data)
    return response.data
  } catch (error) {
    console.error("Error in API call:", error)
    throw error
  }
}

export const deleteRequestToBecomeTeacher = async (requestId: string) => {
  try {
    const response = await apiService.delete(`role-change-request/delete/${requestId}`)
    console.log("API call response:", response.data)
    return response.data
  } catch (error) {
    console.error("Error in API call:", error)
    throw error
  }
}



export default {submitRequestToBecomeTeacher, getListRequestToBecomeTeacher}

