import { useState, useEffect, useMemo } from "react";
import TokoroPlusBanner from "../../../components/Banner/Banner";
import TeacherCard, {
  type Teacher,
} from "../../../components/TeacherCard/TeacherCard";
import VietnameseTrialSection from "../../../components/VietnameseTrialSection/VietnameseTrialSection";
import { useAuth } from "../../../context/AppContext";
import {
  Filter,
  RefreshCw,
  SearchIcon,
  ArrowUp,
  ArrowDown,
  Loader2,
} from "lucide-react";
import { Button } from "../../../components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import { Checkbox } from "../../../components/ui/checkbox";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Input } from "../../../components/ui/input";
import { Badge } from "../../../components/ui/badge";
// Import the API functions
import {
  getAllExpertises,
  getAllTeachers,
} from "../../../apis/publicPortalApis";

export default function HomePage() {
  const { user } = useAuth();

  // Teachers data state with loading and error handling
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoadingTeachers, setIsLoadingTeachers] = useState(true);
  const [teachersError, setTeachersError] = useState<string | null>(null);

  // Search, filter, and sort states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedExpertise, setSelectedExpertise] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<
    "none" | "price-asc" | "price-desc"
  >("none");
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);

  // Add state for expertise data from API
  const [expertiseData, setExpertiseData] = useState<Record<string, string>>(
    {}
  );
  const [isLoadingExpertise, setIsLoadingExpertise] = useState(false);
  const [expertiseError, setExpertiseError] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [paginatedTeachers, setPaginatedTeachers] = useState<Teacher[]>([]);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch teachers data on component mount
  useEffect(() => {
    const fetchTeachers = async () => {
      setIsLoadingTeachers(true);
      setTeachersError(null);
      try {
        const response = await getAllTeachers();
        if (response.success && response.result) {
          setTeachers(response.result);
        } else {
          setTeachersError(response.message || "Failed to load teachers");
        }
      } catch (error) {
        console.error("Error fetching teachers:", error);
        setTeachersError("Error loading teachers data");
      } finally {
        setIsLoadingTeachers(false);
      }
    };

    fetchTeachers();
  }, []);

  // Fetch expertise data on component mount
  useEffect(() => {
    const fetchExpertise = async () => {
      setIsLoadingExpertise(true);
      setExpertiseError(null);
      try {
        const data = await getAllExpertises();
        if (data.success && data.result) {
          setExpertiseData(data.result);
        } else {
          setExpertiseError("Failed to load expertise data");
        }
      } catch (error) {
        console.error("Error fetching expertise:", error);
        setExpertiseError("Error loading expertise data");
      } finally {
        setIsLoadingExpertise(false);
      }
    };

    fetchExpertise();
  }, []);

  // Transform expertise data from API for UI display
  const allExpertise = useMemo(() => {
    if (Object.keys(expertiseData).length > 0) {
      // Use the human-readable values from the API
      return Object.values(expertiseData).sort();
    }
    // Fallback to extracting from teachers data if API data is not available
    return Array.from(
      new Set(teachers.flatMap((teacher) => teacher.expertises || []))
    ).sort();
  }, [expertiseData, teachers]);

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...teachers].filter((teacher) => {
      const matchesSearch = teacher.teacherName
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesExpertise =
        selectedExpertise.length === 0 ||
        (teacher.expertises &&
          teacher.expertises.some((exp) => selectedExpertise.includes(exp)));
      return matchesSearch && matchesExpertise;
    });

    if (sortOrder !== "none") {
      filtered = [...filtered].sort((a, b) => {
        const priceA = a.courseDetails?.avgPrice || 0;
        const priceB = b.courseDetails?.avgPrice || 0;
        return sortOrder === "price-asc" ? priceA - priceB : priceB - priceA;
      });
    }

    setFilteredTeachers(filtered);
  }, [searchTerm, selectedExpertise, sortOrder, teachers]);

  // Handle pagination and calculate total pages based on filtered results
  useEffect(() => {
    const newTotalPages = Math.ceil(filteredTeachers.length / itemsPerPage);
    setTotalPages(newTotalPages > 0 ? newTotalPages : 1);

    // Ensure currentPage is valid after filtering/changing itemsPerPage
    setCurrentPage((prevPage) => {
      const newCurrentPage = Math.min(
        prevPage,
        newTotalPages > 0 ? newTotalPages : 1
      );
      const startIndex = (newCurrentPage - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      setPaginatedTeachers(filteredTeachers.slice(startIndex, endIndex));
      return newCurrentPage;
    });
  }, [filteredTeachers, currentPage, itemsPerPage]);

  const handleExpertiseChange = (expertise: string) => {
    setSelectedExpertise((prev) =>
      prev.includes(expertise)
        ? prev.filter((exp) => exp !== expertise)
        : [...prev, expertise]
    );
  };

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedExpertise([]);
    setSortOrder("none");
  };

  return (
    <main className="container w-full mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">
          Hello! {user !== null ? user?.fullName : "Guy"}
        </h1>
        <p className="text-gray-500">
          Find your perfect Japanese language journey with personalized teacher
          recommendations
        </p>
      </div>

      {/* Redesigned Search and Filter Section */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8 border border-gray-100">
        <div className="p-5 bg-gradient-to-r from-red-50 to-white">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search Bar */}
            <div className="flex-1 min-w-[240px]">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <SearchIcon className="w-4 h-4 text-gray-500" />
                </div>
                <Input
                  type="search"
                  className="pl-10"
                  placeholder="Search by teacher name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Sort by Price */}
            <div className="w-[210px]">
              <Select
                value={sortOrder}
                onValueChange={(value) =>
                  setSortOrder(value as "none" | "price-asc" | "price-desc")
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sort by price" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="price-asc">
                    <div className="flex items-center gap-2">
                      <ArrowUp className="h-4 w-4 text-green-600" />
                      <span>Price</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="price-desc">
                    <div className="flex items-center gap-2">
                      <ArrowDown className="h-4 w-4 text-red-600" />
                      <span>Price</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Filter Popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Filter className="h-4 w-4" />
                  Filter
                  {selectedExpertise.length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {selectedExpertise.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] p-4" align="end">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Filter by Expertise</h3>
                    {selectedExpertise.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedExpertise([])}
                        className="h-8 px-2 text-xs"
                      >
                        Clear all
                      </Button>
                    )}
                  </div>

                  <div className="max-h-[300px] overflow-y-auto px-2 space-y-2">
                    {isLoadingExpertise ? (
                      <div className="flex justify-center items-center py-4">
                        <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                        <span className="ml-2 text-sm text-gray-500">
                          Loading expertise...
                        </span>
                      </div>
                    ) : expertiseError ? (
                      <div className="text-center py-2 text-sm text-red-500">
                        {expertiseError}
                      </div>
                    ) : (
                      allExpertise.map((expertise) => (
                        <div
                          key={expertise}
                          className="flex items-center space-x-2"
                        >
                          <Checkbox
                            id={`expertise-${expertise}`}
                            checked={selectedExpertise.includes(expertise)}
                            onCheckedChange={() =>
                              handleExpertiseChange(expertise)
                            }
                          />
                          <Label
                            htmlFor={`expertise-${expertise}`}
                            className="text-sm cursor-pointer"
                          >
                            {expertise}
                          </Label>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* Reset Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={resetFilters}
              title="Reset all filters"
              className="h-10 w-10"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      {/* Loading State */}
      {isLoadingTeachers ? (
        <div className="flex justify-center items-center py-16 bg-white rounded-xl shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-red-500 mr-3" />
          <p className="text-lg text-gray-600">Loading teachers...</p>
        </div>
      ) : teachersError ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-red-500 text-2xl">!</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900">Error</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
            {teachersError}
          </p>
          <Button
            onClick={() => window.location.reload()}
            className="mt-4"
            variant="outline"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      ) : filteredTeachers.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {paginatedTeachers.map((teacher) => (
              <TeacherCard key={teacher.teacherId} teacher={teacher} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 my-8">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>

              <div className="flex items-center gap-1">
                {/* Create pagination buttons */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      className="w-8 h-8 p-0"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </Button>
                  )
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <SearchIcon className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">
            No teachers found
          </h3>
          <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
            We couldn't find any teachers matching your current filters. Try
            adjusting your search criteria.
          </p>
          <Button onClick={resetFilters} className="mt-4">
            <RefreshCw className="h-4 w-4 mr-2" />
            Reset all filters
          </Button>
        </div>
      )}

      <TokoroPlusBanner />

      <VietnameseTrialSection />
    </main>
  );
}
