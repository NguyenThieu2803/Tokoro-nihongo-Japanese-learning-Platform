import { File, FileText, Image } from "lucide-react";

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + " B";
  else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  else return (bytes / 1048576).toFixed(1) + " MB";
};

export const getFileIcon = (type: string) => {
  const normalizedType = type.toUpperCase();
  switch (normalizedType) {
    case "PDF":
      return <FileText className="w-10 h-10 text-red-500" />;
    case "DOCX":
    case "DOC":
      return <FileText className="w-10 h-10 text-blue-500" />;
    case "PPT":
      return <FileText className="w-10 h-10 text-orange-500" />;
    case "EXCEL":
    case "XLSX":
    case "XLS":
      return <FileText className="w-10 h-10 text-green-500" />;
    case "MP3":
    case "WAV":
      return <File className="w-10 h-10 text-purple-500" />;
    case "MP4":
    case "MOV":
    case "AVI":
    case "VIDEO":
      return <File className="w-10 h-10 text-indigo-500" />;
    case "JPG":
    case "JPEG":
    case "PNG":
    case "GIF":
    case "SVG":
    case "IMAGE":
      return <Image className="w-10 h-10 text-green-500" />;
    default:
      return <File className="w-10 h-10 text-gray-500" />;
  }
};
