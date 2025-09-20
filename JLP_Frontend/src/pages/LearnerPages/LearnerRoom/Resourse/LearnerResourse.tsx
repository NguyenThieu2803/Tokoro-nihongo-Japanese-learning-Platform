/* eslint-disable @typescript-eslint/no-explicit-any */
import type React from "react";

import { useState, useEffect } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Search,
  SortAsc,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { Button } from "../../../../components/ui/button";
import { Input } from "../../../../components/ui/input";
import { Badge } from "../../../../components/ui/badge";
import { Card, CardContent } from "../../../../components/ui/Card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../../components/ui/tooltip";
import { FileResource } from "../../../TeacherPages/Students/Resource/ResourceTab ";
import { useParams } from "react-router-dom";
import { getFileIcon } from "../../../../utils/formatFileSize";
import { getAllResources } from "../../../../apis/teacherPortalApis";
import { APIResponse } from "../../../../apis/api-config";

// Helper function to format file size
const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + " B";
  else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  else return (bytes / 1048576).toFixed(1) + " MB";
};

const LearnerResourceTab: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const [resources, setResources] = useState<FileResource[]>([]);
  const [filteredResources, setFilteredResources] = useState<FileResource[]>(
    []
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState<"name" | "date">("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Fetch resources from API
  useEffect(() => {
    const fetchResources = async () => {
      if (!roomId) return;

      try {
        setIsLoading(true);
        setError(null);
        const data: APIResponse = await getAllResources(roomId);
        // Convert uploadDate strings to Date objects
        const resourcesWithDates = (data.result || []).map((resource: any) => ({
          ...resource,
          uploadDate: new Date(resource.uploadDate),
        }));
        setResources(resourcesWithDates);
        setFilteredResources(resourcesWithDates);
      } catch (err) {
        console.error("Failed to fetch resources:", err);
        setError("Failed to load resources. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchResources();
  }, [roomId]);

  const itemsPerPage = 8;
  const totalPages = Math.ceil(filteredResources.length / itemsPerPage);

  // Filter and sort resources
  useEffect(() => {
    let result = [...resources];

    // Apply search filter
    if (searchQuery) {
      result = result.filter((resource) =>
        resource.fileName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      if (sortOrder === "name") {
        return sortDirection === "asc"
          ? a.fileName.localeCompare(b.fileName)
          : b.fileName.localeCompare(a.fileName);
      } else {
        // Safely handle date comparison
        const dateA =
          a.uploadDate instanceof Date ? a.uploadDate : new Date(a.uploadDate);
        const dateB =
          b.uploadDate instanceof Date ? b.uploadDate : new Date(b.uploadDate);

        return sortDirection === "asc"
          ? dateA.getTime() - dateB.getTime()
          : dateB.getTime() - dateA.getTime();
      }
    });

    setFilteredResources(result);
    setCurrentPage(1); // Reset to first page when filters change
  }, [resources, searchQuery, sortOrder, sortDirection]);

  // Get current page items
  const getCurrentPageItems = () => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredResources.slice(startIndex, endIndex);
  };

  // Handle file download
  const handleDownloadClick = async (resource: FileResource) => {
    setDownloadingId(resource.resourceId);
    try {
      const response = await fetch(resource.fileUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = resource.fileName;
      link.click();
      window.URL.revokeObjectURL(url);
      // Optional: Add analytics or tracking here if needed
    } catch (err) {
      console.error("Error downloading file:", err);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Resources</h1>
        <p className="text-muted-foreground">
          Learning materials shared by your teacher
        </p>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search resources..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={sortOrder}
            onValueChange={(value) => setSortOrder(value as "name" | "date")}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="date">Date</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            onClick={() =>
              setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
            }
          >
            <SortAsc
              className={`h-4 w-4 ${
                sortDirection === "desc" ? "rotate-180" : ""
              }`}
            />
          </Button>
        </div>
      </div>

      {/* Resources grid */}
      {isLoading ? (
        <div className="text-center py-12 border rounded-lg bg-muted/20">
          <p>Loading resources...</p>
        </div>
      ) : error ? (
        <div className="text-center py-12 border rounded-lg bg-muted/20">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">Error</h3>
          <p className="text-muted-foreground mt-2">{error}</p>
        </div>
      ) : filteredResources.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {getCurrentPageItems().map((resource) => (
            <Card key={resource.resourceId} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 flex flex-col h-full">
                  <div className="flex justify-between items-start">
                    {getFileIcon(resource.fileType)}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleDownloadClick(resource)}
                            disabled={downloadingId === resource.resourceId}
                          >
                            {downloadingId === resource.resourceId ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Download className="h-4 w-4" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Download</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>

                  <div className="mt-4 flex-1">
                    <h3
                      className="font-medium truncate"
                      title={resource.fileName}
                    >
                      {resource.fileName}
                    </h3>
                    <div className="flex justify-between items-center mt-2 text-sm text-muted-foreground">
                      <span>{formatFileSize(resource.fileSize)}</span>
                      <Badge variant="outline" className="text-xs">
                        {resource.fileType.toUpperCase()}
                      </Badge>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t text-xs text-muted-foreground">
                    <div className="flex items-center">
                      <Calendar className="mr-2 h-3 w-3" />
                      {format(resource.uploadDate, "MMM d, yyyy")}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border rounded-lg bg-muted/10 flex flex-col items-center justify-center">
          <div className="bg-primary/10 p-6 rounded-full mb-4">
            <FileText className="h-16 w-16 text-primary/80" />
          </div>
          <h3 className="text-xl font-medium mb-2">
            No learning materials yet
          </h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            {searchQuery
              ? "We couldn't find any resources matching your search. Try different keywords or clear your search."
              : "Your teacher hasn't shared any learning materials in this room yet. Check back later for files, presentations, and other educational resources."}
          </p>
          {searchQuery && (
            <Button
              variant="outline"
              onClick={() => setSearchQuery("")}
              className="mt-2"
            >
              Clear search
            </Button>
          )}
        </div>
      )}

      {/* Pagination */}
      {filteredResources.length > 0 && (
        <div className="flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            Showing{" "}
            {Math.min(
              filteredResources.length,
              (currentPage - 1) * itemsPerPage + 1
            )}{" "}
            to {Math.min(filteredResources.length, currentPage * itemsPerPage)}{" "}
            of {filteredResources.length} resources
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="text-sm">
              Page {currentPage} of {totalPages || 1}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages || totalPages === 0}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearnerResourceTab;
