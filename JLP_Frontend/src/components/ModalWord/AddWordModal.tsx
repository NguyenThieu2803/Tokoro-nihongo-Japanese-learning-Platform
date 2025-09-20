import { useState } from "react";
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
import { Select } from "@headlessui/react";

interface AddWordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (word: {
    wordId: string;
    notebookId: string;
    wordName: string;
    wordMeaning: string;
    wordType: string;
    wordNote: string;
  }) => void;
  notebookId: string;
}

export function AddWordModal({
  open,
  onOpenChange,
  onSave,
  notebookId,
}: AddWordModalProps) {
  const [word, setWord] = useState({
    wordName: "",
    wordMeaning: "",
    wordType: "VOCAB", // Set mặc định là "Từ vựng"
    wordNote: "",
  });

  const handleSave = () => {
    if (word.wordName && word.wordMeaning) {
      onSave({
        wordId: "",
        notebookId,
        wordName: word.wordName,
        wordMeaning: word.wordMeaning,
        wordType: word.wordType,
        wordNote: word.wordNote,
      });
      setWord({
        wordName: "",
        wordMeaning: "",
        wordType: "VOCAB",
        wordNote: "",
      });
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className=" border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-medium">
              Add new words
            </DialogTitle>
          </div>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="wordName">Vocabulary</Label>
            <Input
              id="wordName"
              value={word.wordName}
              onChange={(e) => setWord({ ...word, wordName: e.target.value })}
              placeholder="Enter vocabulary"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="wordMeaning">Meaning</Label>
            <Input
              id="wordMeaning"
              value={word.wordMeaning}
              onChange={(e) =>
                setWord({ ...word, wordMeaning: e.target.value })
              }
              placeholder="Enter the meaning of the word"
            />
          </div>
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
          <div className="space-y-2">
            <Label htmlFor="wordNote">Note</Label>
            <Textarea
              id="wordNote"
              value={word.wordNote}
              onChange={(e) => setWord({ ...word, wordNote: e.target.value })}
              placeholder="Enter notes for the word"
              rows={3}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancle
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={handleSave}
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
