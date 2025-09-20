import axios from "axios";

export const translateText = async (text: string, sourceLang: string, targetLang: string) => {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    
    const response = await axios.get(url);
    return response.data[0][0][0]; // Trả về nội dung đã dịch
  } catch (error) {
    console.error("Lỗi khi dịch:", error);
    return "Lỗi dịch văn bản";
  }
};
