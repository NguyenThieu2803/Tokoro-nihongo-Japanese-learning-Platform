/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import {
  FileEdit,
  Pencil,
  Plus,
  Save,
  CircleArrowLeft,
  Volume2,
  Loader2,
  Trash,
  WalletCards,
  Import,
  FileDown,
} from "lucide-react";
import { Button } from "../../../components/ui/button";
import * as XLSX from "xlsx";
import { Checkbox } from "../../../components/ui/checkbox";
import {
  deleteWord,
  getWords,
  importWords,
  updateWord,
  VocabularyRequest,
} from "../../../apis/word";
import { showErrorToast, showSuccessToast } from "../../../utils/toast";
import { ToastContainer } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import { getNotebookById } from "../../../apis/notebook";
import { createWord } from "../../../apis/word";
import { AddWordModal } from "../../../components/ModalWord/AddWordModal";
import { DeleteWordModal } from "../../../components/ModalWord/DeleteWordModal";
import { EditWordModal } from "../../../components/ModalWord/EditWordModal";
import ReactPaginate from "react-paginate";
import { exportWords } from "../../../apis/word";
import Flashcard from "../../../components/Flashcard/Flashcard";
import { PremiumNotificationModal } from "../../../components/Premium/Premium";

interface RawWord {
  wordName?: unknown;
  wordMeaning?: unknown;
  wordType?: unknown;
  wordNote?: unknown;
  notebookId?: unknown;
}

export default function NotebookDetail() {
  const [filters, setFilters] = useState({
    vocabulary: true,
    pronunciation: true,
    meaning: true,
  });
  const navigate = useNavigate();
  const { notebookId } = useParams();
  const [notebookName, setNotebookName] = useState("");
  const [loading, setLoading] = useState(true);
  const [isAddWordModalOpen, setAddWordModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [page, setPage] = useState(0);
  const itemsPerPage = 6;
  const [isEditWordModalOpen, setEditWordModalOpen] = useState(false);
  const [selectedWordToEdit, setSelectedWordToEdit] =
    useState<VocabularyRequest | null>(null);
  const [vocabularyItems, setVocabularyItems] = useState<any[]>([]);
  const [isFlashcardMode, setIsFlashcardMode] = useState(false);
  const [isOpened, setIsOpened] = useState(false);

  useEffect(() => {
    const fetchNotebookData = async () => {
      try {
        setLoading(true);
        if (notebookId) {
          const notebook = await getNotebookById(notebookId);
          if (notebook) {
            setNotebookName(notebook.name || "Untitled Notebook");

            const words = await getWords(notebookId);
            if (words) {
              setVocabularyItems(words);
            } else {
              showErrorToast(
                "An error occurred while loading vocabulary data."
              );
            }
          } else {
            showErrorToast("Notebook not found");
          }
        } else {
          showErrorToast("Invalid notebookId");
        }
      } catch (error) {
        console.error("Error fetching notebook data:", error);
        showErrorToast("An error occurred while loading data.");
      } finally {
        setLoading(false);
      }
    };

    fetchNotebookData();
  }, [notebookId]);

  // Calculate paginated items and page count
  const pageCount = Math.ceil(vocabularyItems.length / itemsPerPage);
  const paginatedItems = vocabularyItems.slice(
    page * itemsPerPage,
    (page + 1) * itemsPerPage
  );

  // Function to check for duplicate wordName
  const isDuplicateWord = (wordName: string, excludeWordId?: string) => {
    return vocabularyItems.some(
      (item) =>
        item.wordName.toLowerCase() === wordName.toLowerCase() &&
        (!excludeWordId || item.wordId !== excludeWordId)
    );
  };

  // Function to create new word
  const handleCreateNewWord = async (word: VocabularyRequest) => {
    if (!notebookId) {
      showErrorToast("Notebook not found");
      return;
    }

    // Check for duplicate wordName
    if (isDuplicateWord(word.wordName)) {
      showErrorToast(
        `The word "${word.wordName}" already exists in this notebook.`
      );
      return;
    }

    try {
      const result = await createWord(notebookId, word);
      if (result) {
        showSuccessToast("Create new word successfully");
        const updatedWords = await getWords(notebookId);
        if (updatedWords) {
          setVocabularyItems(updatedWords);
          // Adjust page if necessary
          if (
            updatedWords.length > 0 &&
            page > Math.ceil(updatedWords.length / itemsPerPage) - 1
          ) {
            setPage(Math.ceil(updatedWords.length / itemsPerPage) - 1);
          }
        }
      } else {
        showErrorToast("An error occurred while creating a new word.");
      }
    } catch (error) {
      console.error("Error creating word:", error);
      showErrorToast("An error occurred while creating a new word.");
    }
  };

  // Function to update word
  const handleUpdateWord = async (word: Partial<VocabularyRequest>) => {
    if (!word.wordId) {
      showErrorToast("Vocabulary ID not found!");
      return;
    }

    // Check for duplicate wordName, excluding the current word being updated
    if (word.wordName && isDuplicateWord(word.wordName, word.wordId)) {
      showErrorToast(
        `The word "${word.wordName}" already exists in this notebook.`
      );
      return;
    }

    try {
      const result = await updateWord(word.wordId, word);
      if (result) {
        setVocabularyItems((prev) =>
          prev.map((item) =>
            item.wordId === word.wordId ? { ...item, ...result } : item
          )
        );
        showSuccessToast("Update word successfully");
      } else {
        showErrorToast("No response from server!");
      }
    } catch (error) {
      console.error("Error while updating vocabulary:", error);
      showErrorToast("An error occurred while updating word");
    }
  };

  const handleEditWord = (word: VocabularyRequest) => {
    setSelectedWordToEdit(word);
    setEditWordModalOpen(true);
  };

  // Function to delete word
  const handleDeleteWord = async (wordId: string) => {
    try {
      const result = await deleteWord(wordId);
      if (result) {
        const updatedWords = await getWords(notebookId!);
        if (updatedWords) {
          setVocabularyItems(updatedWords);
          // Adjust page if current page becomes empty
          if (
            updatedWords.length > 0 &&
            page > Math.ceil(updatedWords.length / itemsPerPage) - 1
          ) {
            setPage(Math.ceil(updatedWords.length / itemsPerPage) - 1);
          } else if (updatedWords.length === 0) {
            setPage(0);
          }
        }
        showSuccessToast("Delete word successfully");
      }
    } catch {
      showErrorToast("An error occurred while deleting the word");
    }
  };

  const handleOpenDeleteModal = (wordId: string, wordName: string) => {
    setSelectedWord({ id: wordId, name: wordName });
    setIsDeleteModalOpen(true);
  };

  // Function to handle page change
  const handlePageClick = ({ selected }: { selected: number }) => {
    setPage(selected);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Function to handle filter change
  const handleFilterChange = (filter: keyof typeof filters) => {
    setFilters((prev) => ({
      ...prev,
      [filter]: !prev[filter],
    }));
  };

  // Function to speak text
  const speakText = (wordName: string) => {
    if ("speechSynthesis" in window) {
      const voices = speechSynthesis.getVoices();
      const japaneseVoice = voices.find((voice) => voice.lang === "ja-JP");

      const utterance = new SpeechSynthesisUtterance(wordName);
      utterance.lang = "ja-JP";
      if (japaneseVoice) {
        utterance.voice = japaneseVoice;
      }
      utterance.rate = 1.2;
      utterance.pitch = 1.2;

      speechSynthesis.speak(utterance);
    }
  };

  // Function to navigate back
  const handleBack = () => {
    navigate("/flashcards");
  };

  // Function to import from Excel
  const handleImportFromExcel = (
    file: File,
    notebookId: string,
    onImport: (words: VocabularyRequest[]) => void,
    onOpenChange: (open: boolean) => void
  ) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        if (!data) throw new Error("Unable to read file contents");

        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<RawWord>(worksheet);

        if (!Array.isArray(jsonData) || jsonData.length === 0) {
          throw new Error("Excel file does not have matching data");
        }

        const formattedWords: VocabularyRequest[] = [];
        const skippedWords: string[] = [];

        jsonData.forEach((word, index) => {
          if (!word || typeof word !== "object") {
            showErrorToast(`Data error in row ${index + 2}: Invalid data`);
            return;
          }

          const requiredFields = [
            "wordName",
            "wordMeaning",
            "wordType",
            "wordNote",
          ] as const;
          const missingFields = requiredFields.filter(
            (field) =>
              word[field] === undefined ||
              word[field] === null ||
              word[field] === ""
          );

          if (missingFields.length > 0) {
            showErrorToast(
              `Data error in row ${
                index + 2
              }: Missing or invalid columns (${missingFields.join(", ")})`
            );
            return;
          }

          const wordName = String(word["wordName"]).trim();
          // Check for duplicate wordName
          if (isDuplicateWord(wordName)) {
            skippedWords.push(wordName);
            return;
          }

          formattedWords.push({
            wordName,
            wordMeaning: String(word["wordMeaning"]).trim(),
            wordType: String(word["wordType"]).trim(),
            wordNote: String(word["wordNote"]).trim(),
            notebookId: notebookId,
            wordId: "",
          });
        });

        if (skippedWords.length > 0) {
          showErrorToast(
            `Skipped ${
              skippedWords.length
            } duplicate word(s): ${skippedWords.join(", ")}`
          );
        }

        if (formattedWords.length === 0) {
          showErrorToast("No valid words to import after validation.");
          return;
        }

        const result = await importWords(notebookId, formattedWords);
        if (result) {
          showSuccessToast(
            `Imported ${formattedWords.length} word(s) successfully!`
          );
          onImport(result);
          onOpenChange(false);
          const updatedWords = await getWords(notebookId);
          if (updatedWords) {
            setVocabularyItems(updatedWords);
            // Adjust page to show new items
            if (updatedWords.length > 0) {
              setPage(Math.ceil(updatedWords.length / itemsPerPage) - 1);
            }
          }
        }
      } catch (error) {
        console.error("Error importing Excel file:", error);
        showErrorToast("An error occurred while importing the Excel file.");
      }
    };

    reader.onerror = () => {
      showErrorToast("Error reading Excel file");
    };
    reader.readAsBinaryString(file);
  };

  // Function to export to Excel
  const handleExportToExcel = async () => {
    if (!notebookId) {
      showErrorToast("Notebook not found");
      return;
    }

    try {
      if (vocabularyItems.length > 0) {
        await exportWords(notebookId);
        showSuccessToast("Vocabulary data exported successfully");
      } else {
        exportEmptyTemplate();
      }
    } catch (error) {
      console.error("Error exporting words:", error);
      showErrorToast("An error occurred while exporting vocabulary data.");
    }
  };

  // Function to export empty template
  const exportEmptyTemplate = () => {
    try {
      const worksheet = XLSX.utils.aoa_to_sheet([
        ["wordName", "wordMeaning", "wordType", "wordNote"],
        [
          "例: 言葉",
          "Ví dụ: Từ ngữ",
          "Ví dụ: VOCAB, KANJI, GRAMMAR",
          "Ví dụ: Ghi chú về từ",
        ],
      ]);

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Template");
      XLSX.writeFile(workbook, `${notebookName || "Vocabulary"}_Template.xlsx`);

      showSuccessToast("Excel template downloaded successfully");
    } catch (error) {
      console.error("Error creating template:", error);
      showErrorToast("Error creating template");
    }
  };

  // Function to get Excel template
  const handleGetExcelTemplate = () => {
    exportEmptyTemplate();
  };

  // Function to filter vocabulary items
  const getFilteredVocabularyItems = () => {
    return paginatedItems.map((item) => {
      const filteredItem = { ...item };
      if (!filters.vocabulary) {
        filteredItem.wordName = "***";
      }
      if (!filters.pronunciation) {
        filteredItem.wordType = "***";
      }
      if (!filters.meaning) {
        filteredItem.wordMeaning = "***";
      }
      return filteredItem;
    });
  };

  // Function to toggle flashcard mode
  const toggleFlashcardMode = () => {
    setIsFlashcardMode((prev) => !prev);
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
      </div>
    );
  }

  // Render
  return (
    <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      {isFlashcardMode ? (
        <Flashcard
          flashcards={vocabularyItems}
          notebookId={notebookId}
          name={notebookName}
        />
      ) : (
        <div className="flex container mx-auto p-4 max-w-7xl h-screen">
          {/* Sidebar */}
          <div className="w-[350px] h-[120px] bg-white shadow-2xl p-4 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-medium">{notebookName}</h2>
              <div className="flex gap-2">
                <Button onClick={handleBack} variant="ghost" size="icon">
                  <CircleArrowLeft className="h-5 w-5 text-gray-500 cursor-pointer" />
                </Button>
              </div>
            </div>
            <div className="text-sm text-gray-600 mb-4">
              {vocabularyItems.length} word
              {vocabularyItems.length !== 1 ? "s" : ""}
            </div>
          </div>

          {/* Main content */}
          <div className="flex-1 flex flex-col">
            <div className="grid grid-cols-4 gap-4 p-4">
              <Button
                className="h-16 bg-blue-950 hover:bg-blue-600 rounded-lg flex items-center justify-center gap-2"
                onClick={toggleFlashcardMode}
              >
                <WalletCards className="text-3xl" />
                <span className="text-[16px] font-medium text-white">
                  FlashCard
                </span>
              </Button>
              <Button
                onClick={handleGetExcelTemplate}
                className="h-16 bg-blue-950 hover:bg-blue-600 rounded-lg flex items-center justify-center gap-2"
              >
                <FileDown />
                <span className="text-[16px] font-medium text-white">
                  Get an Excel template
                </span>
              </Button>
              <Button
                onClick={() => {
                  const fileInput = document.createElement("input");
                  fileInput.type = "file";
                  fileInput.accept = ".xlsx, .xls";
                  fileInput.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (file && notebookId) {
                      handleImportFromExcel(
                        file,
                        notebookId,
                        setVocabularyItems,
                        setAddWordModalOpen
                      );
                    }
                  };
                  fileInput.click();
                }}
                className="h-16 bg-blue-950 hover:bg-blue-600 rounded-lg flex items-center justify-center gap-2"
              >
                <Import />
                <span className="text-[16px] font-medium text-white">
                  Import from Excel
                </span>
              </Button>
              <Button
                onClick={() => setAddWordModalOpen(true)}
                className="h-16 bg-blue-950 hover:bg-blue-600 rounded-lg flex items-center justify-center gap-2"
              >
                <Plus />
                <span className="text-[16px] font-medium text-white">
                  Create New Word
                </span>
              </Button>
            </div>

            {/* Filter options */}
            <div className="flex items-center gap-4 px-6 py-3 border-b">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="vocabulary"
                  checked={filters.vocabulary}
                  onCheckedChange={() => handleFilterChange("vocabulary")}
                  className="data-[state=checked]:bg-blue-500"
                />
                <label htmlFor="vocabulary" className="text-sm font-medium">
                  Vocabulary
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="meaning"
                  checked={filters.meaning}
                  onCheckedChange={() => handleFilterChange("meaning")}
                  className="data-[state=checked]:bg-blue-500"
                />
                <label htmlFor="meaning" className="text-sm font-medium">
                  Meaning
                </label>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Button
                  onClick={handleExportToExcel}
                  variant="ghost"
                  size="icon"
                >
                  <Save className="h-5 w-5" />
                </Button>
                <Button
                  onClick={() => {
                    const fileInput = document.createElement("input");
                    fileInput.type = "file";
                    fileInput.accept = ".xlsx, .xls";
                    fileInput.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file && notebookId) {
                        handleImportFromExcel(
                          file,
                          notebookId,
                          setVocabularyItems,
                          setAddWordModalOpen
                        );
                      }
                    };
                    fileInput.click();
                  }}
                  variant="ghost"
                  size="icon"
                >
                  <Import className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Vocabulary items */}
            <div className="flex-1 p-4 overflow-auto">
              {paginatedItems.length === 0 ? (
                <div className="flex justify-center items-center h-[200px]">
                  <p className="text-gray-500 text-lg">
                    You have no words, please add a word.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {getFilteredVocabularyItems().map((item) => (
                    <div
                      key={item.wordId}
                      className="border rounded-lg p-4 bg-white shadow-sm"
                    >
                      <div className="flex items-start">
                        <Volume2
                          className="h-5 w-5 cursor-pointer hover:text-blue-800 text-gray-500 mr-2 mt-1"
                          onClick={() =>
                            filters.vocabulary ? speakText(item.wordName) : null
                          }
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <h3 className="text-lg font-medium">
                              {item.wordName}
                            </h3>
                            <div className="flex items-center gap-2">
                              <Button
                                onClick={() =>
                                  handleEditWord(
                                    vocabularyItems.find(
                                      (vItem) => vItem.wordId === item.wordId
                                    )!
                                  )
                                }
                                variant="ghost"
                                size="icon"
                              >
                                <Pencil className="h-5 w-5 text-blue-500" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  handleOpenDeleteModal(
                                    item.wordId,
                                    vocabularyItems.find(
                                      (vItem) => vItem.wordId === item.wordId
                                    )?.wordName || ""
                                  )
                                }
                              >
                                <Trash className="h-5 w-5 text-red-500" />
                              </Button>
                            </div>
                          </div>
                          <div className="text-gray-600">
                            {item.wordMeaning}
                          </div>
                          <div className="flex items-center mt-2 text-gray-500">
                            <FileEdit className="h-4 w-4 mr-2" />
                            <span>Note: {item.wordNote}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pagination */}
            {vocabularyItems.length > 0 && (
              <div className="flex items-center justify-center gap-2 py-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => handlePageClick({ selected: page - 1 })}
                  className="h-8 w-8 p-0 rounded-full"
                >
                  <span>&lt;</span>
                </Button>
                <ReactPaginate
                  breakLabel="..."
                  pageCount={pageCount}
                  forcePage={page}
                  onPageChange={handlePageClick}
                  pageRangeDisplayed={3}
                  marginPagesDisplayed={1}
                  containerClassName="flex items-center gap-2"
                  pageClassName="flex items-center"
                  pageLinkClassName="h-8 w-8 flex items-center justify-center rounded-full text-sm font-medium text-gray-700 hover:bg-blue-100"
                  activeLinkClassName="bg-blue-500 text-white"
                  breakClassName="flex items-center"
                  breakLinkClassName="h-8 w-8 flex items-center justify-center text-sm font-medium text-gray-700"
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pageCount - 1}
                  onClick={() => handlePageClick({ selected: page + 1 })}
                  className="h-8 w-8 p-0 rounded-full"
                >
                  <span>&gt;</span>
                </Button>
                <span className="text-sm text-gray-600">
                  Page {page + 1} of {pageCount}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <PremiumNotificationModal isOpen={isOpened} onOpenChange={setIsOpened} />

      <ToastContainer />
      {notebookId && (
        <AddWordModal
          notebookId={notebookId}
          open={isAddWordModalOpen}
          onOpenChange={setAddWordModalOpen}
          onSave={handleCreateNewWord}
        />
      )}
      {selectedWord && (
        <DeleteWordModal
          open={isDeleteModalOpen}
          onOpenChange={setIsDeleteModalOpen}
          onDelete={handleDeleteWord}
          wordId={selectedWord.id}
          wordName={selectedWord.name}
        />
      )}
      {selectedWordToEdit && (
        <EditWordModal
          open={isEditWordModalOpen}
          onOpenChange={setEditWordModalOpen}
          onSave={handleUpdateWord}
          initialWord={selectedWordToEdit}
        />
      )}
    </div>
  );
}
