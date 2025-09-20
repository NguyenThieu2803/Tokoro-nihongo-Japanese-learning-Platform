import { useState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";
import { showErrorToast } from "../../utils/toast";

interface CreateNotebookModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (name: string) => void;
  validateDuplicateNotebook: (name: string) => boolean;
}

export function CreateNotebookModal({
  open,
  onOpenChange,
  onSave,
  validateDuplicateNotebook,
}: CreateNotebookModalProps) {
  const [notebookName, setNotebookName] = useState("");

  const handleSave = () => {
    if (!notebookName.trim()) return;

    if (validateDuplicateNotebook(notebookName.trim())) {
      showErrorToast("Notebook name already exists");
      return;
    }

    onSave(notebookName.trim());
    setNotebookName("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0">
        <DialogHeader className="p-4 pb-2 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-medium">
              Create New Notebook
            </DialogTitle>
          </div>
        </DialogHeader>
        <div className="p-4">
          <Input
            placeholder="Enter notebook name"
            value={notebookName}
            onChange={(e) => setNotebookName(e.target.value)}
            className="mb-4"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={handleSave}
            >
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
