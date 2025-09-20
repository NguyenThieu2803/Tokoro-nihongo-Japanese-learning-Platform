import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import enTranslation from "./translations/en/global.json";
import vnTranslation from "./translations/vn/global.json";
import jpTranslation from "./translations/jp/global.json";

const resources = {
  en: { translation: enTranslation },
  vn: { translation: vnTranslation },
  jp: { translation: jpTranslation },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem("i18nextLng") ?? "en", // Lấy ngôn ngữ từ localStorage
    fallbackLng: ["jp", "vn", "en"], // Ưu tiên jp -> vn -> en
    interpolation: { escapeValue: false },
  });

export default i18n;