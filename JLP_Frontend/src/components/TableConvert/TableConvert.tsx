import { useEffect, useState } from "react";
import { FaVolumeUp, FaCopy, FaCheck } from "react-icons/fa";

interface TableConvertProps {
  name: string;
  katakana: string;
}

const STORAGE_KEY = "convertedName";

const speakText = (text: string) => {
  if ("speechSynthesis" in window) {
    const voices = speechSynthesis.getVoices();
    const japaneseVoice = voices.find((voice) => voice.lang === "ja-JP");

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    if (japaneseVoice) {
      utterance.voice = japaneseVoice;
    }
    utterance.rate = 0.9;
    utterance.pitch = 1.2;

    speechSynthesis.speak(utterance);
  }
};

export default function TableConvert({ name, katakana }: TableConvertProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (name && katakana) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, katakana }));
    }
  }, [name, katakana]);

  const handleCopyToClipboard = () => {
    if (katakana) {
      navigator.clipboard.writeText(katakana);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleSpeak = () => {
    if (katakana) {
      setIsSpeaking(true);
      speakText(katakana);
      setTimeout(() => setIsSpeaking(false), 2000);
    }
  };

  if (!name && !katakana) {
    return null; // Don't render anything if no conversion has been done
  }

  return (
    <div className="pt-8 w-full mx-auto mb-8">
      <h2 className="text-xl text-indigo-700 font-medium mb-4">
        Conversion Results
      </h2>

      <div className="bg-white rounded-lg overflow-hidden shadow-md border border-gray-100">
        {name && katakana ? (
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 border-b pb-4 mb-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Original Name</p>
                <h3 className="text-2xl font-medium">{name}</h3>
              </div>

              <div className="flex items-center">
                <span className="mx-4 text-gray-300 hidden md:block">→</span>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">Japanese Katakana</p>
                <h3 className="text-2xl font-medium text-indigo-700">
                  {katakana}
                </h3>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={handleSpeak}
                className={`p-2 rounded-full ${
                  isSpeaking
                    ? "bg-green-100 text-green-600"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                } transition-colors`}
                title="Listen to pronunciation"
                disabled={isSpeaking}
              >
                <FaVolumeUp />
              </button>

              <button
                onClick={handleCopyToClipboard}
                className={`p-2 rounded-full ${
                  isCopied
                    ? "bg-green-100 text-green-600"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                } transition-colors`}
                title="Copy to clipboard"
              >
                {isCopied ? <FaCheck /> : <FaCopy />}
              </button>
            </div>

            <div className="mt-4 text-sm text-gray-500 bg-gray-50 p-3 rounded">
              <p>Tip: When introducing yourself in Japan, you can say:</p>
              <p className="mt-1 text-base">
                「{name}（{katakana}）と申します。」
              </p>
              <p className="italic mt-1">
                "My name is {name} ({katakana})."
              </p>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">
            Enter your name and click convert to see results
          </div>
        )}
      </div>
    </div>
  );
}
