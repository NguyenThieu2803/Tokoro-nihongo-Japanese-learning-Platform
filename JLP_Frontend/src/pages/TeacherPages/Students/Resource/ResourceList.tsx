import { useState, useEffect } from "react";
import { Loader2, Search, SortAsc } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../../../components/ui/select";
import { getAllResources } from "../../../../apis/teacherPortalApis";
import ResourceCard from "./ResourceCard";
import { FileResource } from "./ResourceTab ";
import PaginationControls from "./PaginationControls";
import { Button } from "../../../../components/ui/button";
import { Input } from "../../../../components/ui/input";

const ResourceList: React.FC<{ roomId: string }> = ({ roomId }) => {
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
  const [isRefreshing, setIsRefreshing] = useState(false);

  const itemsPerPage = 8;
  const totalPages = Math.ceil(filteredResources.length / itemsPerPage);

  useEffect(() => {
    fetchResources();
  }, [roomId]); // This will run when the component mounts or roomId changes

  const fetchResources = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAllResources(roomId);
      const resourcesArray = Array.isArray(data.result) ? data.result : [];
      const resourcesWithDates = resourcesArray.map((r: any) => ({
        ...r,
        uploadDate: new Date(r.uploadDate),
      }));
      setResources(resourcesWithDates);
    } catch (err) {
      console.error("Failed to fetch resources:", err);
      setError("Could not load resources. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let result = [...resources];
    if (searchQuery) {
      result = result.filter((r) =>
        r.fileName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    result.sort((a, b) =>
      sortOrder === "name"
        ? sortDirection === "asc"
          ? a.fileName.localeCompare(b.fileName)
          : b.fileName.localeCompare(a.fileName)
        : sortDirection === "asc"
          ? a.uploadDate.getTime() - b.uploadDate.getTime()
          : b.uploadDate.getTime() - a.uploadDate.getTime()
    );
    setFilteredResources(result);
    setCurrentPage(1);
  }, [resources, searchQuery, sortOrder, sortDirection]);

  const getCurrentPageItems = () => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredResources.slice(start, start + itemsPerPage);
  };

  const handleDelete = async (resourceId: string) => {
    setIsRefreshing(true);
    try {
      // Filter out the deleted resource immediately for better UX
      setResources(current => current.filter(r => r.resourceId !== resourceId));
      await fetchResources(); // Then refresh the full list
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleDownload = async () => {
    // Logic tải xuống được xử lý trong ResourceCard
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Find resource..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={sortOrder}
            onValueChange={(v) => setSortOrder(v as "name" | "date")}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Sắp xếp theo" />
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
              className={`h-4 w-4 ${sortDirection === "desc" ? "rotate-180" : ""
                }`}
            />
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          <span className="block sm:inline">{error}</span>
          <Button
            variant="link"
            className="text-red-700"
            onClick={fetchResources}
            disabled={isLoading}
          >
            Try again
          </Button>
        </div>
      )}

      {isLoading || isRefreshing ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-primary" />
          <p>{isRefreshing ? "Refreshing resources..." : "Loading resources..."}</p>
        </div>
      ) : filteredResources.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {getCurrentPageItems().map((resource) => (
            <ResourceCard
              key={resource.resourceId}
              resource={resource}
              onDelete={handleDelete}
              onDownload={handleDownload}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">Don't have any resources yet.</div>
      )}

      {filteredResources.length > 0 && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};

export default ResourceList;
