import { apiService } from "./api-config";

export const getNotebook = async () => {
  try {
    const response = await apiService.get("/notebooks");
    return response.data.result;
  } catch (error) {
    console.error("Error fetching Notebook:", error);
    return null; 
  }
};

// get notebook by ID
export const getNotebookById = async (notebookId: string) => {
    try {
      const response = await apiService.get(`/notebooks/${notebookId}`);
      return response.data.result;
    } catch (error) {
      console.error("Error fetching Notebook by ID:", error);
      return null; 
    }
};

// create a new notebook
export const createNotebook = async (name: string) => {
    try {
        const response = await apiService.post("/notebooks/create", { name });
        return response.data.result;
    } catch (error) {
        console.error("Error creating Notebook:", error);
        return null;
    }
}

// update a notebook
export const updateNotebook = async (notebookId: string, name: string) => {
    try {
        const response = await apiService.put(`/notebooks/update/${notebookId}`, { name });
        return response.data.result;
    } catch (error) {
        console.error("Error updating Notebook:", error);
        return null;
    }
}

// delete a notebook
export const deleteNotebook = async (notebookId: string) => {
    try {
        const response = await apiService.delete(`/notebooks/delete/${notebookId}`);
        return response.data.result;
    } catch (error) {
        console.error("Error deleting Notebook:", error);
        return null;
    }
}