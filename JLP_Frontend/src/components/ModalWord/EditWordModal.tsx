import { useEffect, useState } from "react";
import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { showWarningToast } from "../../utils/toast";
import { Select } from "@headlessui/react";

interface EditWordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (updatedWord: {
    wordId: string;
    notebookId: string;
    wordName: string;
    wordMeaning: string;
    wordType: string;
    wordNote: string;
  }) => void;
  initialWord: {
    wordId: string;
    notebookId: string;
    wordName: string;
    wordMeaning: string;
    wordType: string;
    wordNote: string;
  } | null;
}

export function EditWordModal({
  open,
  onOpenChange,
  onSave,
  initialWord,
}: EditWordModalProps) {
  const [word, setWord] = useState({
    wordId: "",
    notebookId: "",
    wordName: "",
    wordMeaning: "",
    wordType: "VOCAB",
    wordNote: "",
  });

  // Cập nhật lại state khi initialWord thay đổi
  useEffect(() => {
    if (initialWord) {
      setWord(initialWord);
    }
  }, [initialWord]);

  const handleSave = () => {
    if (!word.wordName.trim()) {
      showWarningToast("Vocabulary cannot be left blank");
      return;
    }

    onSave(word); // Gửi dữ liệu cập nhật lên
    onOpenChange(false); // Đóng modal
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-medium">
              Word editing
            </DialogTitle>
          </div>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {/* Input Từ vựng */}
          <div className="space-y-2">
            <Label htmlFor="wordName">Vocabulary</Label>
            <Input
              id="wordName"
              value={word.wordName}
              onChange={(e) => setWord({ ...word, wordName: e.target.value })}
              placeholder="Enter vocabulary"
            />
          </div>

          {/* Input Nghĩa */}
          <div className="space-y-2">
            <Label htmlFor="wordMeaning">Meaning</Label>
            <Input
              id="wordMeaning"
              value={word.wordMeaning || ""}
              onChange={(e) =>
                setWord({ ...word, wordMeaning: e.target.value })
              }
              placeholder="Enter the meaning of the word"
            />
          </div>

          {/* Select Loại từ */}
          <div className="space-y-2">
            <Label htmlFor="wordType">Word type</Label>
            <Select
              className="block w-full px-2 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none sm:text-sm"
              value={word.wordType}
              onChange={(e) => setWord({ ...word, wordType: e.target.value })}
            >
              <option value="VOCAB">Vocabulary</option>
              <option value="GRAMMAR">Grammar</option>
              <option value="KANJI">Kanji</option>
            </Select>
          </div>

          {/* Textarea Ghi chú */}
          <div className="space-y-2">
            <Label htmlFor="wordNote">Note</Label>
            <Textarea
              id="wordNote"
              value={word.wordNote || ""}
              onChange={(e) => setWord({ ...word, wordNote: e.target.value })}
              placeholder="Enter note"
              rows={3}
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={handleSave}
          >
            Update
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
