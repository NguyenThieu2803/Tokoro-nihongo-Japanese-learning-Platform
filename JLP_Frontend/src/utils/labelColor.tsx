import { getAllExpertises } from "../apis/publicPortalApis";

// Default color mapping for expertises
const defaultColorMap: Record<string, { bg: string; text: string }> = {
  // JLPT levels
  JLPT: { bg: "bg-blue-100", text: "text-blue-700" },
  N1: { bg: "bg-blue-100", text: "text-blue-700" },
  N2: { bg: "bg-indigo-100", text: "text-indigo-700" },
  N3: { bg: "bg-cyan-100", text: "text-cyan-700" },
  N4: { bg: "bg-teal-100", text: "text-teal-700" },
  N5: { bg: "bg-emerald-100", text: "text-emerald-700" },

  // Proficiency levels
  Beginner: { bg: "bg-green-100", text: "text-green-700" },
  Intermediate: { bg: "bg-yellow-100", text: "text-yellow-700" },
  Advanced: { bg: "bg-orange-100", text: "text-orange-700" },

  // Language skills
  Business: { bg: "bg-purple-100", text: "text-purple-700" },
  Conversational: { bg: "bg-fuchsia-100", text: "text-fuchsia-700" },
  Reading: { bg: "bg-pink-100", text: "text-pink-700" },
  Writing: { bg: "bg-rose-100", text: "text-rose-700" },
  Grammar: { bg: "bg-red-100", text: "text-red-700" },
  Kanji: { bg: "bg-amber-100", text: "text-amber-700" },
  Cultural: { bg: "bg-lime-100", text: "text-lime-700" },
  Speaking: { bg: "bg-violet-100", text: "text-violet-700" },

  // Japanese writing systems
  Hiragana: { bg: "bg-sky-100", text: "text-sky-700" },
  Katakana: { bg: "bg-blue-200", text: "text-blue-800" },

  // Additional skills
  Vocabulary: { bg: "bg-emerald-200", text: "text-emerald-800" },
  Listening: { bg: "bg-amber-200", text: "text-amber-800" },
  Translation: { bg: "bg-indigo-200", text: "text-indigo-800" },
  Pronunciation: { bg: "bg-pink-200", text: "text-pink-800" },

  // Specialized Japanese
  Honorifics: { bg: "bg-purple-200", text: "text-purple-800" },
  Keigo: { bg: "bg-violet-200", text: "text-violet-800" },
  "Formal Japanese": { bg: "bg-indigo-300", text: "text-indigo-900" },
  "Travel Japanese": { bg: "bg-green-200", text: "text-green-800" },
  "Anime Japanese": { bg: "bg-fuchsia-200", text: "text-fuchsia-800" },
  "Manga Japanese": { bg: "bg-rose-200", text: "text-rose-800" },
  "Daily Conversation": { bg: "bg-cyan-200", text: "text-cyan-800" },
  "Exam Preparation": { bg: "bg-orange-200", text: "text-orange-800" },
  "Online Teaching": { bg: "bg-blue-300", text: "text-blue-900" },
  "Children's Japanese": { bg: "bg-lime-200", text: "text-lime-800" },
  "Professional Japanese": { bg: "bg-slate-200", text: "text-slate-800" },
};

// Global color map that will be updated from API
const colorMap = { ...defaultColorMap };
let isColorsLoaded = false;

// Function to load expertise data from API
export const loadExpertiseColors = async (): Promise<boolean> => {
  if (isColorsLoaded) return true;

  try {
    const expertises = await getAllExpertises();

    // Update the color map with data from API if available
    if (expertises && Array.isArray(expertises)) {
      expertises.forEach((expertise: any) => {
        if (expertise.name && expertise.bgColor && expertise.textColor) {
          colorMap[expertise.name] = {
            bg: expertise.bgColor,
            text: expertise.textColor,
          };
        }
      });
    }

    isColorsLoaded = true;
    return true;
  } catch (error) {
    console.error("Failed to load expertise colors:", error);
    return false;
  }
};

// Color mapping function for expertise labels
export const getExpertiseColor = (
  expertise: string
): { bg: string; text: string } => {
  // Try to load colors if not loaded yet
  if (!isColorsLoaded) {
    loadExpertiseColors().catch(console.error);
  }

  // Check if this expertise contains any keywords in our mapping
  for (const keyword in colorMap) {
    if (expertise.includes(keyword)) {
      return colorMap[keyword];
    }
  }

  // Default color if no match is found
  return { bg: "bg-gray-100", text: "text-gray-700" };
};

// Initialize the color map as soon as possible
loadExpertiseColors().catch(console.error);
