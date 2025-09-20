import { useState } from "react";
import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";

interface DeleteWordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: (wordId: string) => Promise<void>; // Hàm xử lý xóa trả về Promise
  wordId: string;
  wordName: string; // Hiển thị tên từ để người dùng xác nhận
}

export function DeleteWordModal({
  open,
  onOpenChange,
  onDelete,
  wordId,
  wordName,
}: DeleteWordModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await onDelete(wordId);
      onOpenChange(false); // Đóng modal khi xóa thành công
    } catch (err) {
      setError("An error occurred while deleting the word. Please try again.");
      console.error("Delete error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader className="border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-medium">
              Delete word
            </DialogTitle>
          </div>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-gray-600">
            Are not you sure you want to delete the word "
            <strong>{wordName}</strong>"? This action cannot be undone.
          </p>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700"
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
