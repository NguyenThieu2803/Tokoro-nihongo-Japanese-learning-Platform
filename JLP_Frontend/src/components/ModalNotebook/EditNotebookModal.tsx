import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";
import { showErrorToast } from "../../utils/toast";

interface EditNotebookModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (notebookId: string, name: string) => void;
  validateDuplicateNotebook: (name: string) => boolean;
  notebook: { id: string; title: string } | null;
}

export function EditNotebookModal({
  open,
  onOpenChange,
  onSave,
  notebook,
  validateDuplicateNotebook,
}: EditNotebookModalProps) {
  const [notebookName, setNotebookName] = useState("");

  useEffect(() => {
    if (notebook) {
      setNotebookName(notebook.title);
    }
  }, [notebook]);

  const handleSave = () => {
    if (!notebookName.trim() || !notebook) return;

    if (validateDuplicateNotebook(notebookName.trim())) {
      showErrorToast("Notebook name already exists");
      return;
    }

    onSave(notebook.id, notebookName.trim());
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0">
        <DialogHeader className="p-4 pb-2 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-medium">
              Edit Notebook
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => onOpenChange(false)}
            >
              <span className="sr-only">Close</span>
            </Button>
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
