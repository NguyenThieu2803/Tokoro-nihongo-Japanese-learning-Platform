export interface FileResource {
  resourceId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadDate: Date;
  fileUrl: string;
}

import { useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { useParams } from "react-router-dom";
import ResourceList from "./ResourceList";
import UploadDialog from "./UploadDialog";

const ResourceTab: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [uploadCounter, setUploadCounter] = useState(0);

  const handleUploadComplete = () => {
    setShowUploadDialog(false);
    setUploadCounter((prev) => prev + 1); // Increment counter to trigger re-render
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Resources</h1>
          <p className="text-muted-foreground">
            Upload and manage learning materials for your students
          </p>
        </div>
        <Button
          onClick={() => setShowUploadDialog(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Upload className="mr-2 h-4 w-4" /> Upload File
        </Button>
      </div>

      {roomId && <ResourceList roomId={roomId} key={uploadCounter} />}
      {showUploadDialog && roomId && (
        <UploadDialog roomId={roomId} onUploadComplete={handleUploadComplete} />
      )}
    </div>
  );
};

export default ResourceTab;
