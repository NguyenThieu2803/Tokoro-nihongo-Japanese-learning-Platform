import { useState, useRef } from "react";
import { Upload, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../../../../components/ui/dialog";
import { uploadReources } from "../../../../apis/teacherPortalApis";
import FilePreview from "./FilePreview";
import { Input } from "../../../../components/ui/input";
import { Button } from "../../../../components/ui/button";

const allowedFileTypes = [
  "pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx",
  "jpg", "jpeg", "png", "gif", "svg", "mp3", "wav", "mp4", "mov", "avi"
];

const UploadDialog: React.FC<{ roomId: string; onUploadComplete: () => void }> = ({ roomId, onUploadComplete }) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files).filter((file) => {
        const ext = file.name.split(".").pop()?.toLowerCase() || "";
        return allowedFileTypes.includes(ext);
      });
      setSelectedFiles(files);
      if (files.length !== e.target.files.length) {
        setError("Some files are not supported and have been removed.");
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      const files = Array.from(e.dataTransfer.files).filter((file) => {
        const ext = file.name.split(".").pop()?.toLowerCase() || "";
        return allowedFileTypes.includes(ext);
      });
      setSelectedFiles(files);
      if (files.length !== e.dataTransfer.files.length) {
        setError("Some files are not supported and have been removed.");
      }
    }
  };

  const handleUpload = async () => {
    if (isUploading || selectedFiles.length === 0) return; // Prevent multiple uploads

    setIsUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => formData.append("files", file));

      // Simulate progress updates (you can replace with real progress if your API supports it)
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 95) {
            clearInterval(progressInterval);
            return 95;
          }
          return prev + 5;
        });
      }, 300);

      await uploadReources(roomId, formData);
      setUploadProgress(100);
      clearInterval(progressInterval);

      setTimeout(() => {
        setSelectedFiles([]);
        onUploadComplete();
      }, 500); // Small delay to show 100% progress
    } catch (err) {
      console.error("Upload failed:", err);
      setError("Upload failed. Please check your network connection and try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={(open) => {
      if (!open && !isUploading) { // Prevent closing during upload
        onUploadComplete();
      }
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Resources</DialogTitle>
          <DialogDescription>
            Upload file for your student. File supported: PDF, DOC, DOCX, PPT, PPTX, Images (JPG, PNG), media (MP3, MP4).
          </DialogDescription>
        </DialogHeader>

        {error && <div className="text-red-600 bg-red-50 p-2 rounded">{error}</div>}

        <div
          className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <Input
            type="file"
            ref={fileInputRef}
            className="hidden"
            multiple
            accept={allowedFileTypes.map((type) => `.${type}`).join(",")}
            onChange={handleFileSelect}
          />
          <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">
            Drag & Drop your files here
          </h3>
          <p className="text-muted-foreground mt-2">
            Or click to select files
          </p>
        </div>

        {selectedFiles.length > 0 && (
          <div className="mt-4 space-y-2 max-h-[200px] overflow-y-auto">
            <h4 className="font-medium">File đã chọn ({selectedFiles.length})</h4>
            {selectedFiles.map((file, index) => (
              <FilePreview
                key={index}
                file={file}
                onRemove={() => !isUploading && setSelectedFiles((prev) => prev.filter((_, i) => i !== index))}
              />
            ))}
          </div>
        )}

        {isUploading && (
          <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        )}

        <DialogFooter className="sm:justify-between">
          <Button
            variant="outline"
            onClick={onUploadComplete}
            disabled={isUploading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={selectedFiles.length === 0 || isUploading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading... {uploadProgress}%
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" /> Upload {selectedFiles.length > 0 ? `(${selectedFiles.length})` : ""}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UploadDialog;