import { useState, useEffect } from "react";
import { getNotebook, createNotebook } from "../../../apis/notebook";
import { Loader2, Plus } from "lucide-react";
import { Card, CardContent } from "../../../components/ui/Card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { createWord } from "../../../apis/word";
import { showSuccessToast } from "../../../utils/toast";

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

interface Notebook {
  notebookId: string;
  name: string;
  createdDate: string;
}

interface NotebookModalProps {
  word: JishoWord;
  isOpen: boolean;
  onClose: () => void;
}

const NotebookModal = ({ word, isOpen, onClose }: NotebookModalProps) => {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [isLoadingNotebooks, setIsLoadingNotebooks] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState("");
  const [isCreatingNotebook, setIsCreatingNotebook] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Load notebooks when dialog opens
  useEffect(() => {
    if (isOpen) {
      fetchNotebooks();
    }
  }, [isOpen]);

  const fetchNotebooks = async () => {
    setIsLoadingNotebooks(true);
    setError("");
    try {
      const notebooksData = await getNotebook();
      console.log("Fetched notebooks:", notebooksData);
      setNotebooks(notebooksData || []);
      return notebooksData;
    } catch (error) {
      console.error("Error fetching notebooks:", error);
      setError("Failed to load notebooks.");
      return [];
    } finally {
      setIsLoadingNotebooks(false);
    }
  };

  const handleCreateNotebook = async () => {
    if (!newNotebookName.trim()) return;

    setIsCreatingNotebook(true);
    setError("");
    try {
      const newNotebook = await createNotebook(newNotebookName);
      if (newNotebook) {
        // Log the received notebook to verify its structure
        console.log("Created notebook:", newNotebook);

        // Show a success message
        showSuccessToast(`Notebook "${newNotebookName}" created successfully!`);
        setNewNotebookName("");

        // Re-fetch the entire notebook list to ensure we have the latest data
        await fetchNotebooks();
      }
    } catch (error) {
      console.error("Error creating notebook:", error);
      setError("Failed to create notebook.");
    } finally {
      setIsCreatingNotebook(false);
    }
  };

  const handleSaveToNotebook = async (notebookId: string) => {
    if (!word || isSaving) return;

    setIsSaving(true);
    setError("");
    try {
      const wordType =
        word.partsOfSpeech.length > 0
          ? mapPartsOfSpeechToWordType(word.partsOfSpeech)
          : "VOCAB";

      const vocabularyItem = {
        wordId: word.id?.toString() || Date.now().toString(),
        notebookId,
        wordName: word.kanji || word.keyword,
        wordMeaning: word.meanings.join(", ") || "",
        wordNote: word.wikipediaDefinition || "",
        wordType,
      };

      const data = await createWord(notebookId, vocabularyItem);
      if (data) {
        showSuccessToast(
          `${word.kanji || word.keyword} saved to ${data.notebook.name}`
        );
        onClose(); // Close dialog immediately after success
      }
    } catch (error) {
      console.error("Error saving word to notebook:", error);
      setError("Failed to save word to notebook.");
    } finally {
      setIsSaving(false);
    }
  };

  // Map partsOfSpeech to backend-compatible wordType (based on prior enum mismatch issue)
  const mapPartsOfSpeechToWordType = (partsOfSpeech: string[]): string => {
    const lowerParts = partsOfSpeech.map((part) => part.toLowerCase());
    if (lowerParts.includes("kanji")) return "KANJI";
    if (
      lowerParts.some(
        (part) => part.includes("grammar") || part.includes("expression")
      )
    )
      return "GRAMMAR";
    return "VOCAB";
  };

  // Add a notification when a notebook is successfully created
  useEffect(() => {
    if (notebooks.length > 0) {
      // This effect will run whenever the notebooks list changes
      console.log("Notebooks updated:", notebooks);
    }
  }, [notebooks]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-lg shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-indigo-700">
            Save to Notebook
          </DialogTitle>
        </DialogHeader>
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded mb-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}
        {isLoadingNotebooks ? (
          <div className="flex justify-center p-6">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
          </div>
        ) : (
          <div className="space-y-6">
            {notebooks.length === 0 ? (
              <p className="text-gray-500 text-center">
                No notebooks found. Create one below.
              </p>
            ) : (
              <div className="space-y-3">
                <Label className="text-gray-700 font-medium">
                  Select a notebook:
                </Label>
                <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                  {notebooks.map((notebook) => (
                    <Card
                      key={notebook.notebookId}
                      className={`cursor-pointer transition-colors ${
                        isSaving
                          ? "opacity-50 cursor-not-allowed"
                          : "hover:bg-indigo-50"
                      } border-gray-200`}
                      onClick={() =>
                        !isSaving && handleSaveToNotebook(notebook.notebookId)
                      }
                    >
                      <CardContent className="p-4">
                        <p className="font-medium text-gray-800">
                          {notebook.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Created:{" "}
                          {new Date(notebook.createdDate).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-4 border-t border-gray-200">
              <Label className="text-gray-700 font-medium">
                Create a new notebook:
              </Label>
              <div className="flex gap-3">
                <Input
                  value={newNotebookName}
                  onChange={(e) => setNewNotebookName(e.target.value)}
                  placeholder="Notebook name"
                  className="flex-1 rounded-lg border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                  disabled={
                    isCreatingNotebook || isSaving || isLoadingNotebooks
                  }
                />
                <Button
                  onClick={handleCreateNotebook}
                  disabled={
                    isCreatingNotebook ||
                    isSaving ||
                    isLoadingNotebooks ||
                    !newNotebookName.trim()
                  }
                  className={`${
                    isCreatingNotebook
                      ? "bg-indigo-400"
                      : "bg-indigo-600 hover:bg-indigo-700"
                  } text-white rounded-lg px-4`}
                >
                  {isCreatingNotebook ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Create
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
            className="border-gray-300 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NotebookModal;
