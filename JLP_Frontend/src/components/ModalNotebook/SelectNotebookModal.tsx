import { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { Input } from "../../components/ui/input";
import { Plus, Book, Loader2 } from "lucide-react";
import { showErrorToast, showSuccessToast } from "../../utils/toast";
import { createNotebook, getNotebook } from "../../apis/notebook";
import { createWord } from "../../apis/word";

interface Notebook {
  id: string;
  name: string;
}

interface Word {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  example?: string;
}

interface SelectNotebookModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  word: Word | null;
}

export function SelectNotebookModal({
  open,
  onOpenChange,
  word
}: SelectNotebookModalProps) {
  console.log("Modal opened with word:", word);
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("existing");
  const [newNotebookName, setNewNotebookName] = useState("");
  const [selectedNotebookId, setSelectedNotebookId] = useState<string | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      fetchNotebooks();
    }
  }, [open]);

  const fetchNotebooks = async () => {
    setIsLoading(true);
    try {
      const notebooksData = await getNotebook();
      if (notebooksData && Array.isArray(notebooksData)) {
        const mappedNotebooks = notebooksData.map((notebook) => ({
          id: notebook.notebookId || notebook.id,
          name: notebook.name,
        }));
        setNotebooks(mappedNotebooks);
        if (mappedNotebooks.length > 0 && !selectedNotebookId) {
          setSelectedNotebookId(mappedNotebooks[0].id);
        }
      } else {
        console.error("Invalid notebook data format:", notebooksData);
        setNotebooks([]);
      }
    } catch (error) {
      console.error("Error fetching notebooks:", error);
      showErrorToast("Failed to load notebook list");
      setNotebooks([]);
    } finally {
      setIsLoading(false);
    }
  };

  const validateDuplicateNotebook = (name: string): boolean => {
    return notebooks.some(
      (notebook) => notebook.name.toLowerCase() === name.toLowerCase()
    );
  };

  const handleCreateNotebook = async () => {
    if (!newNotebookName.trim()) {
      showErrorToast("Please enter a notebook name");
      return;
    }

    if (validateDuplicateNotebook(newNotebookName.trim())) {
      showErrorToast("Notebook name already exists");
      return;
    }

    setIsSubmitting(true);
    try {
      const newNotebook = await createNotebook(newNotebookName.trim());
      if (newNotebook) {
        showSuccessToast("Notebook created successfully");
        const updatedNotebooks = [
          ...notebooks,
          {
            id: newNotebook.id || newNotebook.notebookId,
            name: newNotebook.name,
          },
        ];
        setNotebooks(updatedNotebooks);
        setSelectedNotebookId(newNotebook.id || newNotebook.notebookId);
        setActiveTab("existing");
        setNewNotebookName("");
      }
    } catch (error) {
      console.error("Error creating notebook:", error);
      showErrorToast("Failed to create new notebook");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddToNotebook = async () => {
    if (!word || !selectedNotebookId) {
      showErrorToast("Please select a notebook to add the word");
      return;
    }

    setIsSubmitting(true);
    try {
      const wordData = {
        wordId: word.id || String(Date.now()),
        notebookId: selectedNotebookId,
        wordName: word.word,
        wordMeaning: word.meaning,
        wordNote: word.example || "",
        wordType: "VOCAB",
      };

      console.log("Sending word data:", wordData);

      const result = await createWord(selectedNotebookId, wordData);
      if (result) {
        showSuccessToast("Word added to notebook successfully");
        onOpenChange(false);
      } else {
        showErrorToast("Failed to add word to notebook");
      }
    } catch (error) {
      console.error("Error adding word to notebook:", error);
      showErrorToast("Failed to add word to notebook");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0">
        <DialogHeader className="p-4 pb-2 border-b">
          <DialogTitle className="text-lg font-medium">
            Add Word to Notebook
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="px-4 pt-2">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="existing">Existing Notebooks</TabsTrigger>
              <TabsTrigger value="new">Create New Notebook</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="existing" className="p-4 pt-2">
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
              </div>
            ) : notebooks.length > 0 ? (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {notebooks.map((notebook) => (
                  <div
                    key={notebook.id}
                    className={`p-3 rounded-md flex items-center cursor-pointer transition-colors ${
                      selectedNotebookId === notebook.id
                        ? "bg-blue-100 border border-blue-300"
                        : "hover:bg-gray-100 border border-gray-200"
                    }`}
                    onClick={() => setSelectedNotebookId(notebook.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedNotebookId(notebook.id);
                      }
                    }}
                  >
                    <Book className="h-5 w-5 text-blue-500 mr-2" />
                    <span className="font-medium">{notebook.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-gray-500">
                <Book className="h-10 w-10 mx-auto mb-2 text-gray-400" />
                <p>You don’t have any notebooks yet</p>
                <Button
                  variant="link"
                  className="text-blue-500 mt-1"
                  onClick={() => setActiveTab("new")}
                >
                  Create a new notebook
                </Button>
              </div>
            )}

            {notebooks.length > 0 && (
              <div className="mt-4 flex justify-end">
                <Button
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={handleAddToNotebook}
                  disabled={!selectedNotebookId || isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : null}
                  Add to Notebook
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="new" className="p-4 pt-2">
            <div className="space-y-4">
              <div>
                <Input
                  placeholder="Enter new notebook name"
                  value={newNotebookName}
                  onChange={(e) => setNewNotebookName(e.target.value)}
                />
              </div>
              <div className="flex justify-end">
                <Button
                  className="bg-blue-600 hover:bg-blue-700 flex items-center"
                  onClick={handleCreateNotebook}
                  disabled={!newNotebookName.trim() || isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  Create New Notebook
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
