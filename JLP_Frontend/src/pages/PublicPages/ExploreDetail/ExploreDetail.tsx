import type React from "react";

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/button";
import { Eye, Plus, Volume2, ArrowLeft } from "lucide-react";
import { apiService } from "../../../apis/api-config";
import { showErrorToast } from "../../../utils/toast";
import { SelectNotebookModal } from "../../../components/ModalNotebook/SelectNotebookModal";
import { ToastContainer } from "react-toastify";

const titles: Record<string, string> = {
  food: "JLPT N5 Vocabulary",
  animal: "JLPT N4 Vocabulary",
  travel: "JLPT N3 Vocabulary",
  school: "JLPT N2 Vocabulary",
  work: "JLPT N1 Vocabulary",
  family: "Food Vocabulary",
  weather: "Animal Vocabulary",
  cat: "Travel Vocabulary",
  dog: "School Vocabulary",
  fish: "Work Vocabulary",
  bird: "Family Vocabulary",
  rabbit: "Weather Vocabulary",
};

const authors: Record<string, string> = {
  food: "Haki Natsumi",
  animal: "Lương Kaka",
  travel: "Mazii",
  school: "Kiêu Lê",
  work: "hoangvan2481",
  family: "November Rain",
  weather: "thanhhang4715",
  cat: "Lưu Nguyên Thanh",
  dog: "Jisho Team",
  fish: "Language Lover",
  bird: "Study Buddy",
  rabbit: "Vocab Master",
};

// Simple Avatar component
const Avatar = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <div
      className={`relative inline-block rounded-full overflow-hidden bg-gray-200 ${className}`}
    >
      {children}
    </div>
  );
};

const AvatarFallback = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gray-200 ${className}`}
    >
      {children}
    </div>
  );
};

interface Word {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  example?: string;
}

interface NotebookDetail {
  id: number;
  title: string;
  wordCount: number;
  author: string;
  views: number;
  words: Word[];
}

export default function NotebookDetailPage() {
  const { keyword } = useParams();
  const navigate = useNavigate();
  const [notebook, setNotebook] = useState<NotebookDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [playingAudio] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
      setIsLoggedIn(true);
    }
  }, []);

  useEffect(() => {
    if (!keyword) return;

    const fetchNotebookDetail = async () => {
      setIsLoading(true);
      try {
        const response = await apiService.get("/dictionary/raw", {
          params: { keyword: keyword },
        });
        console.log("API Response:", response.data); // Log dữ liệu để kiểm tra
        if (!response.data) {
          console.error("Invalid API response format:", response.data);
          setIsLoading(false);
          return;
        }
        interface ApiResponseItem {
          japanese?: { word?: string; reading?: string }[];
          senses?: { english_definitions?: string[]; sentences?: string[] }[];
          slug?: string;
        }

        const words: Word[] = response.data.data.map(
          (item: ApiResponseItem, index: number) => {
            const japaneseEntry =
              item.japanese && item.japanese[0] ? item.japanese[0] : {};

            const senseEntry =
              item.senses && item.senses[0] ? item.senses[0] : {};

            const meaning = senseEntry.english_definitions
              ? senseEntry.english_definitions.join(", ")
              : "";

            const example =
              senseEntry.sentences && senseEntry.sentences[0]
                ? senseEntry.sentences[0]
                : "";

            return {
              id: `${index}`,
              word: japaneseEntry.word || item.slug || "",
              reading: japaneseEntry.reading || "",
              meaning: meaning,
              example: example,
            };
          }
        );

        console.log("Fetched words:", words);

        setNotebook({
          id: 1,
          title: titles[keyword as string] || `${keyword} Vocabulary`,
          wordCount: words.length,
          author: authors[keyword as string] || "Unknown Author",
          views: Math.floor(Math.random() * 15000) + 1000,
          words: words,
        });
      } catch (error) {
        console.error("Error fetching notebook details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotebookDetail();
  }, [keyword]);

  const speakText = (wordName: string) => {
    if ("speechSynthesis" in window) {
      const voices = speechSynthesis.getVoices();
      const japaneseVoice = voices.find((voice) => voice.lang === "ja-JP");

      const utterance = new SpeechSynthesisUtterance(wordName);
      utterance.lang = "ja-JP";
      if (japaneseVoice) {
        utterance.voice = japaneseVoice;
      }
      utterance.rate = 1.3;
      utterance.pitch = 1.6;

      speechSynthesis.speak(utterance);
    }
  };

  const handleAddToNotebook = (word: Word) => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    if (!userInfo?.userId) {
      showErrorToast("Please log in to add a word to a notebook");
      return;
    }

    console.log("Selected word:", word);
    setSelectedWord(word);
    setIsAddModalOpen(true);
  };

  const goBack = () => {
    navigate(-1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!notebook) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-xl text-gray-600 mb-4">Notebook not found</p>
        <Button
          onClick={goBack}
          variant="outline"
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left side - Notebook Card */}
            <div className="md:col-span-1">
              <Card className="p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                <div className="flex flex-col h-full">
                  <h1 className="text-2xl font-bold mb-2">{notebook.title}</h1>
                  <p className="text-gray-600 mb-4">
                    ({notebook.wordCount} words)
                  </p>

                  <div className="flex items-center gap-3 mb-6">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="text-sm">
                        {notebook.author.substring(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{notebook.author}</span>
                  </div>

                  <div className="flex items-center gap-2 text-gray-500 mt-auto">
                    <Eye className="h-5 w-5" />
                    <span>{notebook.views} views</span>
                    <Button
                      onClick={goBack}
                      variant="ghost"
                      className="text-blue-500 hover:text-blue-700 flex items-center gap-2"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Right side - Word List */}
            <div className="md:col-span-2">
              <Card className="p-6 shadow-lg">
                <h2 className="text-xl font-semibold mb-4">Vocabulary List</h2>

                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                  {notebook.words.length > 0 ? (
                    notebook.words.map((word) => (
                      <Card
                        key={word.id}
                        className="p-4 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-medium">
                                {word.word}
                              </h3>
                              <span className="text-gray-500">
                                [{word.reading}]
                              </span>
                            </div>
                            <p className="text-gray-700">{word.meaning}</p>
                            {word.example && (
                              <p className="text-gray-500 text-sm mt-1 italic">
                                {word.example}
                              </p>
                            )}
                          </div>
                          <div className="flex items-start gap-2">
                            {isLoggedIn && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-blue-500 hover:bg-blue-50 hover:text-blue-700"
                                onClick={() => handleAddToNotebook(word)}
                              >
                                <Plus className="h-5 w-5" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className={`h-8 w-8 ${
                                playingAudio === word.word
                                  ? "text-green-500 bg-green-50"
                                  : "text-blue-500 hover:bg-blue-50 hover:text-blue-700"
                              }`}
                              onClick={() => speakText(word.word)}
                              disabled={playingAudio === word.word}
                            >
                              <Volume2 className="h-5 w-5" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))
                  ) : (
                    <div className="flex justify-center items-center py-8">
                      <p className="text-gray-500">
                        No vocabulary in this notebook
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>

          {/* Modal to select notebook for adding word */}
          <SelectNotebookModal
            open={isAddModalOpen}
            onOpenChange={setIsAddModalOpen}
            word={selectedWord}
          />
        </div>
      </div>
      <ToastContainer />
    </>
  );
}
