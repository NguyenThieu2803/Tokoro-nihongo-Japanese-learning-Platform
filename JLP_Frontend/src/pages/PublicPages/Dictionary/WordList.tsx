import axios from "axios";
import { Plus } from "lucide-react";

// Component for kanji stroke animation
const KanjiAnimation = ({ kanji }: { kanji: string }) => {
  const [svgContent, setSvgContent] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [currentCharIndex, setCurrentCharIndex] = useState<number>(0);
  const [showAnimation, setShowAnimation] = useState<boolean>(false);

  // Fetch SVG data from KanjiVG API
  const fetchKanjiSvg = async (char: string) => {
    setIsLoading(true);
    setError("");
    try {
      // Get Unicode of kanji character
      const unicode = char.codePointAt(0)?.toString(16).padStart(5, "0");
      if (!unicode) {
        throw new Error("Could not determine Unicode for this character");
      }

      // Call KanjiVG API to get SVG
      const response = await axios.get(
        `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${unicode}.svg`
      );
      if (response.status !== 200) {
        throw new Error(`Failed to load SVG data (HTTP ${response.status})`);
      }

      const svgText = response.data;
      return svgText;
    } catch (err) {
      console.error("Error loading SVG:", err);
      setError("Could not load stroke order animation.");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Show kanji animation when user clicks the button
  const handleShowAnimation = async () => {
    if (kanji.length === 0) return;

    setShowAnimation(true);
    setCurrentCharIndex(0);

    // Load SVG for first kanji character
    const svg = await fetchKanjiSvg(kanji[0]);
    if (svg) {
      setSvgContent(svg);
    }
  };

  // Go to next kanji character
  const handleNextKanji = async () => {
    if (currentCharIndex < kanji.length - 1) {
      const nextIndex = currentCharIndex + 1;
      setCurrentCharIndex(nextIndex);

      const svg = await fetchKanjiSvg(kanji[nextIndex]);
      if (svg) {
        setSvgContent(svg);
      }
    }
  };

  // Go to previous kanji character
  const handlePreviousKanji = async () => {
    if (currentCharIndex > 0) {
      const prevIndex = currentCharIndex - 1;
      setCurrentCharIndex(prevIndex);

      const svg = await fetchKanjiSvg(kanji[prevIndex]);
      if (svg) {
        setSvgContent(svg);
      }
    }
  };

  // Prepare SVG for animation
  const prepareSvgForAnimation = (svgContent: string) => {
    // Add styles and attributes for animation
    let modifiedSvg = svgContent;

    // Add styles for stroke drawing
    modifiedSvg = modifiedSvg.replace(
      "<svg ",
      '<svg style="max-width: 200px; max-height: 200px; margin: 0 auto;" '
    );

    // Add animations for stroke drawing
    const strokeAnimations = `
      <style>
        path {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: drawStroke 2s linear forwards;
        }
        @keyframes drawStroke {
          to {
            stroke-dashoffset: 0;
          }
        }
        /* Add delay for each stroke */
        path:nth-child(1) { animation-delay: 0s; }
        path:nth-child(2) { animation-delay: 0.2s; }
        path:nth-child(3) { animation-delay: 0.4s; }
        path:nth-child(4) { animation-delay: 0.6s; }
        path:nth-child(5) { animation-delay: 0.8s; }
        path:nth-child(6) { animation-delay: 1s; }
        path:nth-child(7) { animation-delay: 1.2s; }
        path:nth-child(8) { animation-delay: 1.4s; }
        path:nth-child(9) { animation-delay: 1.6s; }
        path:nth-child(10) { animation-delay: 1.8s; }
        path:nth-child(11) { animation-delay: 2s; }
        path:nth-child(12) { animation-delay: 2.2s; }
        path:nth-child(13) { animation-delay: 2.4s; }
        path:nth-child(14) { animation-delay: 2.6s; }
        path:nth-child(15) { animation-delay: 2.8s; }
        path:nth-child(16) { animation-delay: 3s; }
        path:nth-child(17) { animation-delay: 3.2s; }
        path:nth-child(18) { animation-delay: 3.4s; }
        path:nth-child(19) { animation-delay: 3.6s; }
        path:nth-child(20) { animation-delay: 3.8s; }
      </style>
    `;

    // Add styles to SVG
    modifiedSvg = modifiedSvg.replace("</svg>", `${strokeAnimations}</svg>`);

    return modifiedSvg;
  };

  // Render SVG animation
  const renderSvgAnimation = () => {
    if (!svgContent) return null;

    const animatedSvg = prepareSvgForAnimation(svgContent);

    return (
      <div className="kanji-animation">
        <div dangerouslySetInnerHTML={{ __html: animatedSvg }} />
      </div>
    );
  };

  return (
    <div className="mt-4">
      {kanji && kanji.length > 0 && (
        <>
          {!showAnimation ? (
            <button
              onClick={handleShowAnimation}
              className="inline-flex items-center px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition duration-200"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2"
                fill="none"
                viewBox="0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
              Show Stroke Order
            </button>
          ) : (
            <div className="animation-container bg-gray-100 rounded-lg p-4">
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-bold text-lg text-gray-700">
                    Kanji Stroke Order:
                  </h3>
                  <Button
                    onClick={() => setShowAnimation(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </Button>
                </div>

                {kanji.length > 1 && (
                  <div className="text-center mb-2">
                    <span className="text-gray-600 font-medium">
                      Kanji {currentCharIndex + 1}/{kanji.length}:{" "}
                      {kanji[currentCharIndex]}
                    </span>
                  </div>
                )}
              </div>

              {isLoading ? (
                <div className="text-center py-4">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-green-500 border-t-transparent"></div>
                </div>
              ) : error ? (
                <div className="text-center py-4 text-red-500">{error}</div>
              ) : (
                <div className="svg-container flex justify-center items-center">
                  {renderSvgAnimation()}
                </div>
              )}

              {kanji.length > 1 && (
                <div className="flex justify-center space-x-4 mt-4">
                  <button
                    onClick={handlePreviousKanji}
                    disabled={currentCharIndex === 0}
                    className="px-3 py-1 bg-gray-200 rounded-lg disabled:opacity-50"
                  >
                    ←
                  </button>
                  <button
                    onClick={handleNextKanji}
                    disabled={currentCharIndex === kanji.length - 1}
                    className="px-3 py-1 bg-gray-200 rounded-lg disabled:opacity-50"
                  >
                    →
                  </button>
                </div>
              )}

              <div className="mt-4 text-center">
                <button
                  onClick={handleShowAnimation}
                  className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm"
                >
                  Replay
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
// export default DictionarySearch;
import { useState, useEffect } from "react";
import { searchWord } from "../../../apis/dictionaryService";
import { useAuth } from "../../../context/AppContext";
import { Badge } from "../../../components/ui/badge";
import { Loader2, Volume2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { APIResponse } from "../../../apis/api-config";
import NotebookModal from "./NotebookModal";
import { ToastContainer } from "react-toastify";

// Interface for word data from backend
interface JishoWord {
  id?: number;
  keyword: string;
  kanji: string;
  reading: string;
  common: boolean;
  jlptLevel: string | null;
  wikipediaDefinition: string | null;
  meanings: string[];
  partsOfSpeech: string[];
  externalLinks: string[];
}

const DictionarySearch = () => {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<JishoWord[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [speakingWordId, setSpeakingWordId] = useState<number | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showNotebookModal, setShowNotebookModal] = useState(false);
  const [selectedWord, setSelectedWord] = useState<JishoWord | null>(null);
  const { user } = useAuth();

  // Check login status
  useEffect(() => {
    if (user) {
      setIsLoggedIn(user.userId !== undefined && user.userId !== null);
    }
  }, [user]);

  const handleSearch = async () => {
    if (!keyword.trim()) return;

    setError("");
    setResults([]);
    setIsLoading(true);

    try {
      const data: APIResponse = await searchWord(keyword);
      if (data.success) {
        const results = Array.isArray(data.result)
          ? data.result.map((item: JishoWord) => ({
              ...item,
              id: item.id || Date.now() + Math.random(),
            }))
          : [{ ...data.result, id: data.result.id || Date.now() }];
        setResults(results);
      } else {
        setResults([]);
        setError(data.message || "No results found.");
      }
    } catch (err) {
      setError("An error occurred while searching.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const speakJapanese = (word: JishoWord) => {
    const textToSpeak = word.kanji || word.reading || word.keyword;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = "ja-JP";
    setSpeakingWordId(word.id || null);
    utterance.onend = () => setSpeakingWordId(null);
    window.speechSynthesis.speak(utterance);
  };

  const handleAddWord = (word: JishoWord) => {
    setSelectedWord(word);
    setShowNotebookModal(true);
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-t-lg ">
            <CardTitle className="text-3xl font-bold text-center text-red-600">
              <span className="text-red-600">日本語</span> Japanese Dictionary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <Input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter Japanese or English word..."
                className="flex-1 text-lg rounded-lg border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <Button
                onClick={handleSearch}
                disabled={isLoading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-6 transition-colors duration-200"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  "Search"
                )}
              </Button>
            </div>

            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-lg">
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            )}

            <div className="space-y-6">
              {results.map((word) => (
                <Card
                  key={word.id}
                  className="border-gray-200 shadow-sm hover:shadow-md transition-shadow"
                >
                  <CardContent className="pt-6">
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <h2 className="font-bold text-3xl text-gray-800">
                        {word.kanji || word.keyword}
                      </h2>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => speakJapanese(word)}
                        title="Listen to pronunciation"
                        className="hover:bg-gray-100"
                      >
                        <Volume2
                          className={`h-5 w-5 ${
                            speakingWordId === word.id
                              ? "text-indigo-600"
                              : "text-gray-600"
                          }`}
                        />
                      </Button>
                      {isLoggedIn && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAddWord(word)}
                          className="border-indigo-500 text-indigo-600 hover:bg-indigo-50"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add to Notebook
                        </Button>
                      )}
                      {word.common && (
                        <Badge
                          variant="secondary"
                          className="bg-green-100 text-green-800"
                        >
                          Common
                        </Badge>
                      )}
                      {word.jlptLevel && (
                        <Badge
                          variant="outline"
                          className="border-purple-500 text-purple-600"
                        >
                          JLPT {word.jlptLevel}
                        </Badge>
                      )}
                    </div>

                    <p className="text-gray-600 mb-4 text-lg">
                      <span className="font-medium text-indigo-600">
                        Reading:
                      </span>{" "}
                      {word.reading}
                    </p>

                    {word.kanji && <KanjiAnimation kanji={word.kanji} />}

                    {word.partsOfSpeech.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {word.partsOfSpeech.map((pos, idx) => (
                          <Badge
                            key={idx}
                            variant="outline"
                            className="border-gray-300 text-gray-700"
                          >
                            {pos}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="mt-4">
                      <p className="font-medium text-indigo-600 text-lg mb-2">
                        Meaning:
                      </p>
                      {word.meanings.length > 0 ? (
                        <ul className="list-disc list-inside pl-2 text-gray-700 space-y-1">
                          {word.meanings.map((meaning, idx) => (
                            <li key={idx} className="text-lg">
                              {meaning}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-gray-500 italic">
                          No data available
                        </p>
                      )}
                    </div>

                    {word.wikipediaDefinition && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="font-medium text-indigo-600 text-lg mb-2">
                          Wikipedia Definition:
                        </p>
                        <p className="text-gray-700">
                          {word.wikipediaDefinition}
                        </p>
                      </div>
                    )}

                    {word.externalLinks.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="font-medium text-indigo-600 text-lg mb-2">
                          External Links:
                        </p>
                        <ul className="space-y-1">
                          {word.externalLinks.map((link, idx) => (
                            <li key={idx}>
                              <a
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                              >
                                {link.split("/").pop() || link}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {results.length === 0 && !error && !isLoading && (
              <div className="text-center p-12 text-gray-500 bg-gray-50 rounded-lg">
                <p className="mt-2 text-lg">
                  Enter a Japanese or English word to search
                </p>
              </div>
            )}

            {isLoading && (
              <div className="text-center p-12">
                <Loader2 className="mx-auto h-10 w-10 animate-spin text-indigo-500" />
                <p className="mt-2 text-gray-600">Searching...</p>
              </div>
            )}
          </CardContent>
        </Card>

        {selectedWord && (
          <NotebookModal
            word={selectedWord}
            isOpen={showNotebookModal}
            onClose={() => {
              setShowNotebookModal(false);
              setSelectedWord(null);
            }}
          />
        )}
      </div>
      <ToastContainer />
    </>
  );
};

export default DictionarySearch;
