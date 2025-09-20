import { useEffect, useState, useCallback } from "react";
import TableConvert from "../../../components/TableConvert/TableConvert";
import { convertToKatakana } from "../../../apis/convertion";
import { FaArrowRight } from "react-icons/fa";

const STORAGE_KEY = "convertedName";

const NameConvertion = () => {
  const [inputText, setInputText] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [convertedName, setConvertedName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversionHistory, setConversionHistory] = useState<
    Array<{ name: string; katakana: string }>
  >([]);

  useEffect(() => {
    // Load saved data
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      const { name, katakana } = JSON.parse(savedData);
      setDisplayName(name);
      setConvertedName(katakana);
    }

    // Load conversion history if available
    const historyData = localStorage.getItem("nameConversionHistory");
    if (historyData) {
      setConversionHistory(JSON.parse(historyData));
    }
  }, []);

  const handleConvert = useCallback(async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    try {
      const result = await convertToKatakana(inputText);
      setDisplayName(inputText);
      setConvertedName(result);

      // Save to local storage
      const newEntry = { name: inputText, katakana: result };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newEntry));

      // Update history
      const updatedHistory = [newEntry, ...conversionHistory.slice(0, 4)];
      setConversionHistory(updatedHistory);
      localStorage.setItem(
        "nameConversionHistory",
        JSON.stringify(updatedHistory)
      );
    } catch (error) {
      console.error("Name conversion error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, conversionHistory]);

  const handleUseHistoryItem = (item: { name: string; katakana: string }) => {
    setInputText(item.name);
    setDisplayName(item.name);
    setConvertedName(item.katakana);
  };

  return (
    <div className="w-full p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl text-indigo-700 font-medium mb-3">
            Convert Your Name to Japanese
          </h2>
          <p className="text-gray-600 mb-4">
            Enter your name below to convert it to Japanese katakana characters.
            This helps Japanese speakers pronounce your name correctly.
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleConvert();
                  }
                }}
                placeholder="Enter your name here"
                className="w-full border p-4 bg-white rounded-md h-[60px] text-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
              />
              {inputText && (
                <button
                  onClick={() => setInputText("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              onClick={handleConvert}
              disabled={isLoading || !inputText.trim()}
              className="bg-indigo-600 text-white px-6 py-2 rounded-md h-[60px] text-lg font-medium hover:bg-indigo-700 transition-colors duration-200 disabled:opacity-50 flex items-center justify-center min-w-[100px]"
              title="Convert to Japanese"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              ) : (
                <FaArrowRight className="text-xl" />
              )}
            </button>
          </div>

          {/* Conversion history */}
          {conversionHistory.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-500 mb-2">Recent conversions:</p>
              <div className="flex flex-wrap gap-2">
                {conversionHistory.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleUseHistoryItem(item)}
                    className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 flex items-center"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <TableConvert
          name={String(displayName)}
          katakana={String(convertedName)}
        />
      </div>
    </div>
  );
};

export default NameConvertion;
