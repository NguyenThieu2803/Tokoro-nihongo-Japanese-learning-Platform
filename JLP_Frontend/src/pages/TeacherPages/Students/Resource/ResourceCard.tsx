import {
  Calendar,
  Download,
  MoreHorizontal,
  Trash2,
  Loader2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "../../../../components/ui/dropdown-menu";
import { format } from "date-fns";
import { deleteResource } from "../../../../apis/teacherPortalApis";
import { useState } from "react";
import { formatFileSize, getFileIcon } from "../../../../utils/formatFileSize";
import { Card, CardContent } from "../../../../components/ui/Card";
import { Button } from "../../../../components/ui/button";
import { Badge } from "../../../../components/ui/badge";
import { FileResource } from "./ResourceTab ";

const ResourceCard: React.FC<{
  resource: FileResource;
  onDelete: (resourceId: string) => void;
  onDownload: (resource: FileResource) => void;
}> = ({ resource, onDelete, onDownload }) => {
  const [deleting, setDeleting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDeleteClick = async () => {
    setDeleting(true);
    try {
      await deleteResource(resource.resourceId);
      onDelete(resource.resourceId);
    } catch (err) {
      console.error("Lỗi khi xóa:", err);
    } finally {
      setDeleting(false);
    }
  };

  const handleDownloadClick = async () => {
    setDownloading(true);
    try {
      const response = await fetch(resource.fileUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = resource.fileName;
      link.click();
      window.URL.revokeObjectURL(url);
      onDownload(resource);
    } catch (err) {
      console.error("Lỗi khi tải xuống:", err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 flex flex-col h-full">
        <div className="flex justify-between items-start">
          {getFileIcon(resource.fileType)}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleDownloadClick}
                disabled={downloading}
              >
                {downloading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" /> Download
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600"
                onClick={handleDeleteClick}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="mt-4 flex-1">
          <h3 className="font-medium truncate" title={resource.fileName}>
            {resource.fileName}
          </h3>
          <div className="flex justify-between items-center mt-2 text-sm text-muted-foreground">
            <span>{formatFileSize(resource.fileSize)}</span>
            <Badge variant="outline">{resource.fileType.toUpperCase()}</Badge>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t text-xs text-muted-foreground">
          <Calendar className="mr-2 h-3 w-3 inline" />
          {format(resource.uploadDate, "MMM d, yyyy")}
        </div>
      </CardContent>
    </Card>
  );
};

export default ResourceCard;
