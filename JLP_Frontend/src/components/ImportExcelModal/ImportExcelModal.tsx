import type React from "react";

import { useState } from "react";
import { X, Upload } from "lucide-react";
import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import * as XLSX from "xlsx";

interface ImportExcelModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (words: { id: number; text: string }[]) => void;
}

export function ImportExcelModal({
  open,
  onOpenChange,
  onImport,
}: ImportExcelModalProps) {
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleImport = async () => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const words = XLSX.utils.sheet_to_json<{
          [key: string]: string | number;
        }>(worksheet);
        const formattedWords = words.map((word, index) => ({
          id: index,
          text: word["text"] as string,
        }));

        onImport(formattedWords);
        setFile(null);
        onOpenChange(false);
      } catch (error) {
        console.error("Error importing Excel file:", error);
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="pb-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-medium">
              Nhập từ Excel
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Đóng</span>
            </Button>
          </div>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <DialogDescription>
            Upload an Excel file containing your vocabulary list. The Excel file
            should have columns: vocabulary, pronunciation, meaning and
            examples.
          </DialogDescription>
          <div className="flex items-center gap-4">
            <Input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              className="flex-1"
            />
            <Button
              onClick={handleImport}
              disabled={!file}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Upload className="mr-2 h-4 w-4" />
              Nhập
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
