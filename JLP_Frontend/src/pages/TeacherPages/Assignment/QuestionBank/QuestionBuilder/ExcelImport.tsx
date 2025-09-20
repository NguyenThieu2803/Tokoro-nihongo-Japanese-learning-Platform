import React from "react";
import { useDropzone } from "react-dropzone";
import { FileSpreadsheet } from "lucide-react";

interface ExcelImportProps {
  onFileUpload: (files: File[]) => void;
  isLoading: boolean;
  error: string | null;
}

const ExcelImport: React.FC<ExcelImportProps> = ({
  onFileUpload,
  isLoading,
  error,
}) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onFileUpload,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/vnd.ms-excel": [".xls"],
    },
    multiple: false,
  });

  return (
    <div className="mb-4">
      <label className="font-bold block mb-2">Import from Excel file</label>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center ${
          isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
        }`}
      >
        <input {...getInputProps()} />
        <FileSpreadsheet className="mx-auto h-12 w-12 text-gray-400 mb-2" />
        {isDragActive ? (
          <p>Push file into the box to upload</p>
        ) : (
          <p>Drag and drop a file here, or click to select a file</p>
        )}
      </div>
      {isLoading && <p className="mt-2 text-gray-500">Processing...</p>}
      {error && <p className="mt-2 text-red-500">{error}</p>}
    </div>
  );
};

export default ExcelImport;
