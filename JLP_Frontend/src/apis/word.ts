import { apiService } from "./api-config";
import { showErrorToast, showSuccessToast } from "../utils/toast";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";

export interface VocabularyResponse {
  wordId: string;
  notebookId: {
    notebookId: string;
    name: string;
  }
  wordName: string;
  wordMeaning: string;
  wordType: string;
  wordNote: string;
}

export interface VocabularyRequest {
  wordId: string;
  notebookId: string;
  wordName: string;
  wordMeaning: string;
  wordType: string;
  wordNote: string;
}

// Lấy danh sách từ trong một sổ tay
export const getWords = async (
  notebookId: string
): Promise<VocabularyResponse[] | null> => {
  try {
    const response = await apiService.get(`/word/notebook/${notebookId}`);
    return response.data.result;
  } catch (error) {
    console.error("Error fetching Words:", error);
    return null;
  }
};

// This API function will be used to save dictionary words to notebooks
// Tạo một từ mới trong sổ tay
export const createWord = async (
  notebookId: string,
  wordData: VocabularyRequest
) => {
  try {
    const response = await apiService.post(
      `/word/notebook/${notebookId}/create`,
      wordData
    );
    return response.data.result;
  } catch (error) {
    console.error("Error creating Word:", error);
    return null;
  }
};

// Import danh sách từ từ file Excel
export const importWords = async (
  notebookId: string,
  words: VocabularyRequest[]
) => {
  if (!notebookId || !words || words.length === 0) {
    showErrorToast("Dữ liệu không hợp lệ hoặc danh sách từ trống");
    return null;
  }
  try {
    const response = await apiService.post(
      `/word/import/${notebookId}`,
      words
    );
    return response.data.result;
  } catch (error) {
    console.error("Error importing Words:", error);
    return null;
  }
};

// Export danh sách từ ra file Excel
export const exportWords = async (notebookId: string) => {
  try {
    let allWords: VocabularyRequest[] = [];
    let page = 0;
    const size = 6; 
    let hasMore = true;

    while (hasMore) {
      const response = await apiService.get(`/word/notebook/${notebookId}`, {
        params: { page, size }
      });

      console.log(`📌 API Response (page ${page}):`, response.data);

      const words = response.data.result || [];

      if (words.length > 0) {
        allWords = [...allWords, ...words];
        page++; 
      } else {
        hasMore = false; 
      }
    }

    if (allWords.length === 0) {
      showErrorToast("Không có từ vựng nào để xuất");
      return;
    }

    console.log("📌 Tất cả từ vựng:", allWords);

    // Chuyển đổi dữ liệu để xuất file Excel
    const formattedWords = allWords.map((word) => ({
      "Từ vựng": word.wordName,
      "Nghĩa": word.wordMeaning,
      "Loại từ": word.wordType,
      "Ghi chú": word.wordNote || "Không có",
    }));

    const wordSheet = XLSX.utils.json_to_sheet(formattedWords);
    const wordWorkbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wordWorkbook, wordSheet, "Words");

    const buffer = XLSX.write(wordWorkbook, { type: "array", bookType: "xlsx" });
    const blob = new Blob([buffer], { type: "application/octet-stream" });
    saveAs(blob, "Words.xlsx");

    showSuccessToast("Xuất file thành công!");

  } catch (error) {
    console.error("Lỗi khi xuất dữ liệu từ vựng:", error);
    showErrorToast("Lỗi khi xuất dữ liệu từ vựng");
  }
};

// Cập nhật một từ theo ID
export const updateWord = async (
  wordId: string,
  wordData: Partial<VocabularyRequest>
) => {
  try {
    const response = await apiService.put(`/word/${wordId}/update`, wordData);
    return response.data.result;
  } catch (error) {
    console.error("Error updating Word:", error);
    return null;
  }
};

// Xóa một từ theo ID
export const deleteWord = async (wordId: string) => {
  try {
    await apiService.delete(`/word/${wordId}/delete`);
    return true;
  } catch (error) {
    console.error("Error deleting Word:", error);
    return false;
  }
};
