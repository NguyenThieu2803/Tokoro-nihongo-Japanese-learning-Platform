import { X } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { formatFileSize, getFileIcon } from "../../../../utils/formatFileSize";

const FilePreview: React.FC<{ file: File; onRemove: () => void }> = ({ file, onRemove }) => (
  <div className="flex items-center justify-between bg-muted/50 p-2 rounded">
    <div className="flex items-center">
      {getFileIcon(file.name.split(".").pop() || "")}
      <div className="ml-2 overflow-hidden">
        <p className="truncate max-w-[200px]">{file.name}</p>
        <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
      </div>
    </div>
    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onRemove}>
      <X className="h-4 w-4" />
    </Button>
  </div>
);

export default FilePreview;