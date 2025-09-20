import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";

interface DeleteNotebookModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (notebookId: string) => void;
  notebook: { id: string; title: string } | null;
}

export function DeleteNotebookModal({
  open,
  onOpenChange,
  onConfirm,
  notebook,
}: DeleteNotebookModalProps) {
  const handleDelete = () => {
    if (notebook) {
      onConfirm(String(notebook.id));
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0">
        <DialogHeader className="p-4 pb-2 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-medium">
              Delete Notebook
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
          <DialogDescription className="mb-4">
            Are you sure you want to delete the notebook "{notebook?.title}"?
            This action cannot be undone.
          </DialogDescription>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
