import { useState, useEffect } from "react";
import { FaMicrophone, FaExchangeAlt } from "react-icons/fa";
import { IoLanguage } from "react-icons/io5";
import { translateText } from "../../../apis/google";
import { Button } from "../../../components/ui/button";
import romanjiToHiragana from "../../../utils/hiragana";

// Debounce utility function
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const Translator = () => {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sourceLang, setSourceLang] = useState("ja");
  const [targetLang, setTargetLang] = useState("en");
  const [romanjiMode, setRomanjiMode] = useState(false);

  // Debounce input text to avoid excessive API calls
  const debouncedInputText = useDebounce(inputText, 500);

  // Effect for automatic translation when text changes
  useEffect(() => {
    if (debouncedInputText.trim()) {
      handleTranslate();
    }
  }, [debouncedInputText, sourceLang, targetLang]);

  // Handle translation
  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    try {
      const result = await translateText(inputText, sourceLang, targetLang);
      setOutputText(result);
    } catch {
      setOutputText("Translation error. Please try again.");
    }
    setLoading(false);
  };

  // Swap languages
  const handleSwapLanguages = async () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(outputText);
    setOutputText("");

    if (outputText.trim()) {
      setLoading(true);
      try {
        const result = await translateText(outputText, targetLang, sourceLang);
        setOutputText(result);
      } catch {
        setOutputText("Translation error. Please try again.");
      }
      setLoading(false);
    }
  };

  // Text-to-speech function
  const speakText = () => {
    if (!outputText.trim()) return;

    const speech = new SpeechSynthesisUtterance();
    speech.text = outputText;
    speech.lang = targetLang;
    speech.volume = 1;
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
  };

  // Improved romanji to hiragana conversion
  const convertRomanjiToHiragana = (text: string): string => {
    // Sort the keys by length (longest first) to match longer patterns first
    const keys = Object.keys(romanjiToHiragana).sort((a, b) => b.length - a.length);
    
    let result = "";
    let buffer = text.toLowerCase();
    
    while (buffer.length > 0) {
      let matched = false;
      
      // Try to match the longest patterns first
      for (const key of keys) {
        if (buffer.startsWith(key)) {
          result += romanjiToHiragana[key];
          buffer = buffer.slice(key.length);
          matched = true;
          break;
        }
      }
      
      // If no pattern matches, keep the character as is
      if (!matched) {
        result += buffer[0];
        buffer = buffer.slice(1);
      }
    }
    
    return result;
  };

  // Handle key events for conversion
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (romanjiMode && e.key === "Enter") {
      e.preventDefault(); // Prevent adding a newline
      
      // Convert the input text to hiragana and update it directly
      const converted = convertRomanjiToHiragana(inputText);
      setInputText(converted);
      
      // Trigger translation with the new converted text
      setTimeout(() => {
        handleTranslate();
      }, 100);
    } else if (e.ctrlKey && e.key === "Enter") {
      handleTranslate();
    }
  };

  // Toggle romanji conversion mode
  const toggleRomanjiMode = () => {
    setRomanjiMode(!romanjiMode);
  };

  return (
    <div className="flex flex-col items-center p-6 space-y-6">
      {/* Language Selection */}
      <div className="flex w-full max-w-4xl justify-between items-center p-4 rounded-lg bg-white border border-gray-200">
        <select
          className="p-3 border rounded-md text-lg"
          value={sourceLang}
          onChange={(e) => setSourceLang(e.target.value)}
          aria-label="Source language"
        >
          <option value="ja">Japanese</option>
          <option value="en">English</option>
          <option value="vi">Vietnamese</option>
        </select>

        <Button
          className="p-4 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition"
          onClick={handleSwapLanguages}
        >
          <FaExchangeAlt size={20} />
        </Button>

        <select
          className="p-3 border rounded-md text-lg"
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          aria-label="Target language"
        >
          <option value="en">English</option>
          <option value="vi">Vietnamese</option>
          <option value="ja">Japanese</option>
        </select>
      </div>

      {/* Input and Output Area */}
      <div className="flex w-full max-w-4xl justify-between p-4 bg-white border border-gray-200 rounded-lg space-x-4">
        <div className="w-1/2 relative">
          <textarea
            className="w-full p-4 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 h-48 text-lg"
            placeholder={
              romanjiMode 
                ? "Type romanji here and press Enter to convert to hiragana" 
                : "Enter text to translate"
            }
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
          ></textarea>

          <Button
            className={`absolute bottom-2 right-2 p-2 rounded-full transition ${
              romanjiMode 
                ? 'bg-blue-500 text-white hover:bg-blue-600' 
                : 'bg-gray-200 hover:bg-gray-300'
            }`}
            onClick={toggleRomanjiMode}
            title={romanjiMode ? "Romanji mode active" : "Enable romanji mode"}
          >
            <IoLanguage size={18} />
          </Button>
          
          {romanjiMode && (
            <div className="absolute bottom-14 right-2 bg-blue-100 text-blue-800 text-xs p-1 px-2 rounded">
              Press Enter to convert
            </div>
          )}
        </div>

        <div className="w-1/2 p-4 border rounded-lg bg-gray-50 h-48 text-lg overflow-auto relative">
          {loading ? (
            <div className="flex justify-center items-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            outputText || "Translation will appear here"
          )}

          {outputText && (
            <Button
              className="absolute bottom-2 right-2 p-2 bg-gray-200 rounded-full hover:bg-gray-300 transition"
              onClick={speakText}
            >
              <FaMicrophone size={18} />
            </Button>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex w-full max-w-4xl justify-between items-center">
        <div className="text-sm text-gray-500">
          {romanjiMode && "Romanji conversion mode is active"}
        </div>

        <button
          className="px-6 py-2 bg-blue-600 text-white rounded-md text-lg hover:bg-blue-700 transition disabled:opacity-50"
          onClick={handleTranslate}
          disabled={loading}
        >
          {loading ? "Translating..." : "Translate"}
        </button>
      </div>
    </div>
  );
};

export default Translator;