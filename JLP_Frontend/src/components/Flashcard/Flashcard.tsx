import { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/Card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Settings, Volume2, CircleArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import { Slider } from "../../components/ui/slider";
import { Label } from "../../components/ui/label";
import { Switch } from "../../components/ui/Switch";

interface VocabularyItem {
  wordId: string;
  notebookId: string;
  wordName: string;
  wordMeaning: string;
}

interface FlashcardProps {
  flashcards: VocabularyItem[];
  notebookId?: string;
  name?: string;
}

export const Flashcard = ({ flashcards, notebookId, name }: FlashcardProps) => {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [displayMode, setDisplayMode] = useState<"word" | "meaning" | "random">(
    "word"
  );
  const [speechRate, setSpeechRate] = useState(0.9);
  const [speechVolume, setSpeechVolume] = useState(1.0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState<VocabularyItem | null>(null);
  const navigate = useNavigate();

  // Restore currentCardIndex from localStorage
  useEffect(() => {
    if (notebookId && flashcards.length > 0) {
      const savedIndex = localStorage.getItem(`flashcard_${notebookId}`);
      if (savedIndex !== null) {
        const index = parseInt(savedIndex, 10);
        if (index >= 0 && index < flashcards.length) {
          setCurrentCardIndex(index);
        }
      }
    }
  }, [notebookId, flashcards]);

  // Save currentCardIndex to localStorage
  useEffect(() => {
    if (notebookId && flashcards.length > 0) {
      localStorage.setItem(
        `flashcard_${notebookId}`,
        currentCardIndex.toString()
      );
    }
  }, [currentCardIndex, notebookId, flashcards]);

  // Auto-play cards
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (autoPlay && flashcards.length > 0) {
      timer = setInterval(() => {
        nextCard();
      }, 5000);
    }
    return () => clearInterval(timer);
  }, [autoPlay, flashcards]);

  // Auto-speak when showing front
  useEffect(() => {
    if (autoSpeak && !isFlipped && flashcards[currentCardIndex]) {
      const currentCard = flashcards[currentCardIndex];
      const textToSpeak =
        displayMode === "meaning"
          ? currentCard.wordMeaning
          : currentCard.wordName;
      speakText(textToSpeak);
    }
  }, [currentCardIndex, isFlipped, autoSpeak, displayMode]);

  const nextCard = () => {
    setCurrentCardIndex((prev) => (prev + 1) % flashcards.length);
    setIsPlaying(false);
    setIsFlipped(false);
  };

  const prevCard = () => {
    setCurrentCardIndex(
      (prev) => (prev - 1 + flashcards.length) % flashcards.length
    );
    setIsPlaying(false);
    setIsFlipped(false);
  };

  const toggleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const speakText = (text: string) => {
    if ("speechSynthesis" in window) {
      const voices = speechSynthesis.getVoices();
      const japaneseVoice = voices.find((voice) => voice.lang === "ja-JP");
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ja-JP";
      if (japaneseVoice) utterance.voice = japaneseVoice;
      utterance.rate = speechRate;
      utterance.volume = speechVolume;
      utterance.pitch = 1.2;
      speechSynthesis.speak(utterance);
      setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleViewDetails = (word: VocabularyItem) => {
    setSelectedWord(word);
    setIsDetailsOpen(true);
  };

  const currentCard = flashcards[currentCardIndex];
  const isRandomMode = displayMode === "random";
  const showMeaningFirst =
    displayMode === "meaning" || (isRandomMode && Math.random() > 0.5);
  const frontText = showMeaningFirst
    ? currentCard?.wordMeaning
    : currentCard?.wordName;
  const backText = showMeaningFirst
    ? currentCard?.wordName
    : currentCard?.wordMeaning;

  if (flashcards.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <Card className="w-full max-w-md shadow-lg dark:bg-gray-800">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200">
              No flashcards available
            </h2>
            <Button
              onClick={handleBack}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen  dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-2xl mt-[-120px] shadow-xl rounded-2xl overflow-hidden dark:bg-gray-800">
        <CardContent className="">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">
              Notebook: {name}
            </h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Settings className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                </Button>
              </DialogTrigger>
              <DialogContent className="dark:bg-gray-800">
                <DialogHeader>
                  <DialogTitle className="text-gray-800 dark:text-gray-200">
                    Flashcard Settings
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-6">
                  <div>
                    <Label className="text-gray-700 dark:text-gray-300">
                      Speech Rate
                    </Label>
                    <Slider
                      value={[speechRate]}
                      onValueChange={([value]) => setSpeechRate(value)}
                      min={0.5}
                      max={2}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700 dark:text-gray-300">
                      Speech Volume
                    </Label>
                    <Slider
                      value={[speechVolume]}
                      onValueChange={([value]) => setSpeechVolume(value)}
                      min={0}
                      max={1}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-gray-700 dark:text-gray-300">
                      Auto-play cards
                    </Label>
                    <Switch checked={autoPlay} onCheckedChange={setAutoPlay} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-gray-700 dark:text-gray-300">
                      Auto-speak word
                    </Label>
                    <Switch
                      checked={autoSpeak}
                      onCheckedChange={setAutoSpeak}
                    />
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Display Mode Selector */}
          <div className="flex justify-end mb-2">
            <Select
              value={displayMode}
              onValueChange={(value) =>
                setDisplayMode(value as "word" | "meaning" | "random")
              }
            >
              <SelectTrigger className="w-40 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600">
                <SelectValue placeholder="Display Mode" />
              </SelectTrigger>
              <SelectContent className="dark:bg-gray-700">
                <SelectItem value="word">Word First</SelectItem>
                <SelectItem value="meaning">Meaning First</SelectItem>
                <SelectItem value="random">Random</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${
                    ((currentCardIndex + 1) / flashcards.length) * 100
                  }%`,
                }}
              />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 text-center">
              Card {currentCardIndex + 1} of {flashcards.length}
            </p>
          </div>

          {/* Flip Card */}
          <div
            className={`relative w-full h-64 transition-transform duration-500 [transform-style:preserve-3d] cursor-pointer perspective-1000 ${
              isFlipped ? "[transform:rotateY(180deg)]" : ""
            }`}
            onClick={toggleFlip}
            role="button"
            aria-label="Flip flashcard"
          >
            {/* Front Side */}
            <div className="absolute w-full h-full bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-gray-700 rounded-lg shadow-md flex flex-col items-center justify-between [backface-visibility:hidden] p-6">
              <div className="flex flex-col items-center mt-5">
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={isPlaying}
                  onClick={(e) => {
                    e.stopPropagation();
                    speakText(frontText);
                  }}
                  className="mb-4 hover:bg-blue-100 dark:hover:bg-gray-600"
                  aria-label="Speak text"
                >
                  <Volume2 className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                </Button>
                <h3 className="text-3xl font-bold text-blue-700 dark:text-blue-300 text-center">
                  {frontText}
                </h3>
                <button
                  className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 mt-4 underline"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewDetails(currentCard);
                  }}
                  aria-label="View details"
                >
                  View Details
                </button>
              </div>
              <div className="flex justify-between w-full px-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    prevCard();
                  }}
                  className="hover:bg-blue-100 dark:hover:bg-gray-700"
                  aria-label="Previous card"
                >
                  <span className="text-xl">←</span>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    nextCard();
                  }}
                  className="hover:bg-blue-100 dark:hover:bg-gray-700"
                  aria-label="Next card"
                >
                  <span className="text-xl">→</span>
                </Button>
              </div>
            </div>

            {/* Back Side */}
            <div className="absolute w-full h-full bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-gray-700 rounded-lg shadow-md flex flex-col items-center justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] p-6">
              <h3 className="text-3xl font-bold text-blue-700 dark:text-blue-300 text-center mt-20">
                {backText}
              </h3>
              <div className="flex justify-between w-full px-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    prevCard();
                  }}
                  className="hover:bg-blue-100 dark:hover:bg-gray-700"
                  aria-label="Previous card"
                >
                  <span className="text-xl">←</span>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    nextCard();
                  }}
                  className="hover:bg-blue-100 dark:hover:bg-gray-700"
                  aria-label="Next card"
                >
                  <span className="text-xl">→</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Additional Actions */}
          <div className="flex justify-center gap-4 mt-4">
            <Button
              onClick={handleBack}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <CircleArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Modal for View Details */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="text-gray-800 dark:text-gray-200">
              Word Details
            </DialogTitle>
          </DialogHeader>
          {selectedWord && (
            <div className="space-y-4">
              <div>
                <Label className="font-semibold text-gray-700 dark:text-gray-300">
                  Word
                </Label>
                <p className="text-lg text-gray-800 dark:text-gray-200">
                  {selectedWord.wordName}
                </p>
              </div>
              <div>
                <Label className="font-semibold text-gray-700 dark:text-gray-300">
                  Meaning
                </Label>
                <p className="text-lg text-gray-800 dark:text-gray-200">
                  {selectedWord.wordMeaning}
                </p>
              </div>
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  onClick={() => speakText(selectedWord.wordName)}
                  disabled={isPlaying}
                  className="flex items-center gap-2 hover:bg-blue-100 dark:hover:bg-gray-700"
                >
                  <Volume2 className="h-4 w-4" />
                  Speak Word
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Flashcard;
