// ImportQuestionsTab.tsx - Tab for importing questions
import React from "react";
import { Plus } from "lucide-react";
import { Button } from "../../../../../components/ui/button";

interface ImportQuestionsTabProps {
  onTemplateDownload: () => void;
  onFileUpload: (file: File) => void;
  onTabChange: (
    tabName:
      | "editReview"
      | "questionBank"
      | "questionLibrary"
      | "publishExam"
      | "viewResults"
  ) => void;
}

// Upload Icon component
const Upload = ({ className }: { className: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
};

// FileSpreadsheet Icon component
const FileSpreadsheet = ({ className }: { className: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <path d="M8 13h2" />
      <path d="M8 17h2" />
      <path d="M14 13h2" />
      <path d="M14 17h2" />
    </svg>
  );
};

const ImportQuestionsTab: React.FC<ImportQuestionsTabProps> = ({
  onTemplateDownload,
  onFileUpload,
  onTabChange, // Receive the tab change handler
}) => {
  const handleFileChange = (e: any) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
      onTabChange("editReview"); // Call onTabChange to switch to EditReviewTab
      // In a real implementation, you might want to parse the Excel file here
      // and pass the data to EditReviewTab, perhaps via a state management system
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Import Questions from Excel</h2>
        <div className="space-x-2">
          <Button
            onClick={onTemplateDownload}
            className="bg-green-500 hover:bg-green-600 text-white"
          >
            <Plus className="mr-2 h-4 w-4" /> Excel Template
          </Button>
          <label htmlFor="excel-upload" className="cursor-pointer">
            <Button variant="outline" onClick={() => onTabChange("editReview")}>
              <Upload className="mr-2 h-4 w-4" /> Upload Excel
            </Button>
            <input
              id="excel-upload"
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </div>
      </div>

      <div className="bg-white rounded-lg p-6 border border-gray-200 text-center flex-1 flex flex-col items-center justify-center">
        <div className="mb-4">
          <FileSpreadsheet className="h-16 w-16 mx-auto text-gray-400" />
        </div>
        <h3 className="text-lg font-medium mb-2">
          Get started with Excel Templates
        </h3>
        <p className="text-gray-500 mb-4">
          Download an Excel template, fill in your questions, and upload to
          create your question bank.
        </p>
        <Button
          onClick={onTemplateDownload}
          variant="outline"
          className="mx-auto"
        >
          <Plus className="mr-2 h-4 w-4" /> Get Excel Template
        </Button>
      </div>
    </div>
  );
};

export default ImportQuestionsTab;
