/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import {
  Search,
  X,
  Filter,
  ChevronDown,
  Clock,
  BookOpen,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock3,
  AlertOctagon,
  ArrowLeft,
} from "lucide-react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import "./learnerExams.css"; // Import custom CSS for fonts
import { ExamAvailable, getAvailableExams } from "../../../apis/LearnerExamAPI";

export default function LearnerExams() {
  const [filter, setFilter] = useState("All Levels");
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All Exams");
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [exams, setExam] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState("Date Created");
  const location = useLocation();
  const navigate = useNavigate();

  // Check if we're viewing a specific exam
  const isExamDetailView = location.pathname.includes("/take-exam/");

  // Function to fetch exams - moved outside useEffect so we can call it elsewhere

  const fetchExams = async () => {
    try {
      setLoading(true);
      const availableExams = await getAvailableExams();
      console.log("API response:", availableExams);
      const mappedExams = availableExams.map((exam: ExamAvailable) => {
        // Check if the exam is within its time window
        const now = new Date();
        const startDate = new Date(exam.startedAt);
        const endDate = new Date(exam.endedAt);

        // If the current time is between start and end dates, force mark as AVAILABLE
        // regardless of what the backend says
        let status = exam.examStatus;
        if (now >= startDate && now <= endDate) {
          status = "AVAILABLE";
          console.log(
            `Exam ${exam.title} is within valid time window. Setting to AVAILABLE.`
          );
        } else {
          console.log(
            `Exam ${
              exam.title
            } is outside time window: ${startDate.toISOString()} to ${endDate.toISOString()}`
          );
        }

        return {
          id: exam.examId,
          title: exam.title,
          type: exam.type,
          questionCount: exam.totalQuestions,
          timeLimit: exam.timeLimit,
          level: exam.levelName,
          teacher: exam.teacherName,
          createdAt: exam.createdAt,
          dueDate: exam.endedAt,
          completed: exam.completed,
          submissionStatus: status,
          startedAt: exam.startedAt,
          endedAt: exam.endedAt,
        };
      });
      setExam(mappedExams);
      setLoading(false);
    } catch (error) {
      console.error("Failed to get available exams:", error);
      setError("Failed to load exams. Please try again later.");
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    const fetchExams = async () => {
      try {
        const availableExams = await getAvailableExams();
        console.log("API response:", availableExams);
        const mappedExams = availableExams.map((exam: ExamAvailable) => {
          // Check if the exam is within its time window
          const now = new Date();
          const startDate = new Date(exam.startedAt);
          const endDate = new Date(exam.endedAt);

          // If the current time is between start and end dates, force mark as AVAILABLE
          // regardless of what the backend says
          let status = exam.examStatus;
          if (now >= startDate && now <= endDate) {
            status = "AVAILABLE";
            console.log(
              `Exam ${exam.title} is within valid time window. Setting to AVAILABLE.`
            );
          } else {
            console.log(
              `Exam ${
                exam.title
              } is outside time window: ${startDate.toISOString()} to ${endDate.toISOString()}`
            );
          }

          return {
            id: exam.examId,
            title: exam.title,
            type: exam.type,
            questionCount: exam.totalQuestions,
            timeLimit: exam.timeLimit,
            level: exam.levelName,
            teacher: exam.teacherName,
            createdAt: exam.createdAt,
            dueDate: exam.endedAt,
            completed: exam.completed,
            submissionStatus: status,
            startedAt: exam.startedAt,
            endedAt: exam.endedAt,
          };
        });
        setExam(mappedExams);
      } catch (error) {
        console.error("Failed to get available exams:", error);
      }
    };

    fetchExams();
  }, []);

  // Add effect to reload exams when returning to the page
  useEffect(() => {
    // Check if we've navigated directly to the exams page (not a sub-route)
    if (location.pathname === '/learner/exams') {
      fetchExams();
    }
  }, [location.pathname]);

  const getLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case "n1":
        return "from-green-500 to-teal-600";
      case "n2":
        return "from-blue-500 to-indigo-600";
      case "n3":
        return "from-purple-500 to-pink-600";
      case "n4":
        return "from-green-500 to-teal-600";
      case "n5":
        return "from-gray-600 to-gray-800";
      default:
        return "from-gray-600 to-gray-800";
    }
  };

  // Filter exams based on active tab
  const filteredExams = exams.filter((exam) => {
    // First filter by tab
    if (activeTab === "All Exams") {
      // No filtering
    } else if (
      activeTab === "In Progress" &&
      exam.submissionStatus?.toUpperCase() !== "IN_PROGRESS"
    ) {
      return false;
    } else if (
      activeTab === "Upcoming" &&
      exam.submissionStatus?.toUpperCase() !== "UPCOMING"
    ) {
      return false;
    } else if (activeTab === "Completed" && exam.completed !== true) {
      return false;
    } else if (
      activeTab === "Past Due" &&
      exam.submissionStatus?.toUpperCase() !== "EXPIRED"
    ) {
      return false;
    }
    // Lọc theo cấp độ
    if (filter !== "All Levels" && exam.level !== filter) {
      return false;
    }

    // Lọc theo từ khóa tìm kiếm
    if (
      searchQuery &&
      !exam.title.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }

    return true;
  });

  // Sort exams
  const sortedExams = [...filteredExams].sort((a, b) => {
    if (sortBy === "Date Created") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else if (sortBy === "Due Date") {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    } else if (sortBy === "Title") {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });

  const resetFilters = () => {
    setFilter("All Levels");
    setSearchQuery("");
  };

  const getStatusBadge = (status: string, completed?: number) => {
    if (completed !== undefined && completed > 0) {
      return (
        <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          <CheckCircle className="w-3 h-3 mr-1" />
          Completed
        </div>
      );
    }

    // Process status according to API values
    switch (status?.toUpperCase()) {
      case "AVAILABLE":
        return (
          <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Available
          </div>
        );
      case "UPCOMING":
        return (
          <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
            <Clock3 className="w-3 h-3 mr-1" />
            Upcoming
          </div>
        );
      case "IN_PROGRESS":
        return (
          <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            <AlertOctagon className="w-3 h-3 mr-1" />
            In Progress
          </div>
        );
      case "EXPIRED":
        return (
          <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <AlertCircle className="w-3 h-3 mr-1" />
            Expired
          </div>
        );
      default:
        return (
          <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            <AlertCircle className="w-3 h-3 mr-1" />
            {status || "Unknown"}
          </div>
        );
    }
  };

  // Custom ExamCard for list view
  const ExamListItem = ({ exam }: { exam: any }) => {
    return (
      <div className="bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all p-4">
        <div className="flex items-center gap-4">
          <div className="flex-grow">
            <div className="flex items-center gap-2 mb-1">
              {getStatusBadge(exam.submissionStatus, exam.completed)}
              <span className="text-xs font-medium text-gray-500">
                Level: {exam.level}
              </span>
            </div>
            <h3 className="text-lg font-bold mb-1">{exam.title}</h3>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
              <div className="flex items-center">
                <BookOpen className="w-4 h-4 mr-1 text-blue-500" />
                <span>{exam.questionCount} Questions</span>
              </div>
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1 text-blue-500" />
                <span>{exam.timeLimit} Minutes</span>
              </div>
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1 text-blue-500" />
                <span>Due: {new Date(exam.dueDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0 hidden md:block">
            <Link
              to={`take-exam/${exam.id}`}
              className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
            >
              View Exam
            </Link>
          </div>
        </div>
      </div>
    );
  };

  if (isExamDetailView) {
    return <Outlet />;
  }
  
    if (loading) {
      return (
        <div className="max-w-4xl mx-auto p-6 min-h-[400px] flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-t-blue-600 border-b-blue-600 border-l-transparent border-r-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-lg font-medium text-gray-700">
              Loading exam details...
            </p>
          </div>
        </div>
      );
    }
  
    if (error) {
      return (
        <div className="max-w-4xl mx-auto p-6">
          <div className="text-center py-12 bg-red-50 rounded-lg border border-red-100">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-600">
              Error Loading Exam
            </h2>
            <p className="mt-2 text-gray-600">{error}</p>
            <button
              onClick={() => navigate(-2)}
              className="mt-6 inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Exam List
            </button>
          </div>
        </div>
      );
    }
  return (
    <div className="max-w-screen-xl mx-auto p-4 md:p-6 learner-exams-container">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">My Exams</h1>
          <p className="text-gray-600">
            View and manage all your exams in one place
          </p>
        </div>
        <button
          onClick={() => fetchExams()}
          className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 flex items-center"
          title="Refresh exam list"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-4 w-4 mr-1" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
            />
          </svg>
          Refresh
        </button>
      </div>

      {/* Show loading indicator when refreshing */}
      {loading && (
        <div className="fixed top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-md shadow-lg z-50 flex items-center">
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Updating exams...
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center border-b border-gray-200 mb-6 overflow-x-auto hide-scrollbar">
        <NavItem
          label="All Exams"
          active={activeTab === "All Exams"}
          onClick={() => setActiveTab("All Exams")}
          count={exams.length}
        />
        <NavItem
          label="In Progress"
          active={activeTab === "In Progress"}
          onClick={() => setActiveTab("In Progress")}
          count={
            exams.filter(
              (e) => e.submissionStatus?.toUpperCase() === "IN_PROGRESS"
            ).length
          }
        />
        <NavItem
          label="Upcoming"
          active={activeTab === "Upcoming"}
          onClick={() => setActiveTab("Upcoming")}
          count={
            exams.filter(
              (e) => e.submissionStatus?.toUpperCase() === "UPCOMING"
            ).length
          }
        />
        <NavItem
          label="Completed"
          active={activeTab === "Completed"}
          onClick={() => setActiveTab("Completed")}
          count={exams.filter((e) => e.completed === true).length}
        />
        <NavItem
          label="Past Due"
          active={activeTab === "Past Due"}
          onClick={() => setActiveTab("Past Due")}
          count={
            exams.filter((e) => e.submissionStatus?.toUpperCase() === "EXPIRED")
              .length
          }
        />
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <div className="flex items-center bg-blue-50 rounded-md px-3 py-1.5 text-sm text-blue-700 font-medium">
              <span className="mr-1">Level: {filter}</span>
              <button onClick={() => setFilter("All Levels")}>
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="absolute top-full left-0 mt-1 z-10">
              <div className="bg-white rounded-md shadow-lg border border-gray-200 p-2 w-48 hidden group-hover:block">
                <div className="space-y-1">
                  {["All Levels", "Beginner", "Intermediate", "Advanced"].map(
                    (level) => (
                      <button
                        key={level}
                        onClick={() => setFilter(level)}
                        className={`w-full text-left px-3 py-1.5 text-sm rounded-md ${
                          filter === level
                            ? "bg-blue-50 text-blue-700"
                            : "hover:bg-gray-100"
                        }`}
                      >
                        {level}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={resetFilters}
            className="text-sm text-blue-600 font-medium hover:underline"
          >
            Reset
          </button>

          <div className="relative group">
            <button className="flex items-center gap-1 border rounded-md px-3 py-1.5 text-sm font-medium hover:bg-gray-50">
              <Filter className="h-4 w-4" />
              <span>Add Filter</span>
            </button>

            <div className="absolute top-full left-0 mt-1 z-10">
              <div className="bg-white rounded-md shadow-lg border border-gray-200 p-2 w-48 hidden group-hover:block">
                <div className="space-y-1">
                  <button className="w-full text-left px-3 py-1.5 text-sm rounded-md hover:bg-gray-100">
                    By Teacher
                  </button>
                  <button className="w-full text-left px-3 py-1.5 text-sm rounded-md hover:bg-gray-100">
                    By Due Date
                  </button>
                  <button className="w-full text-left px-3 py-1.5 text-sm rounded-md hover:bg-gray-100">
                    By Question Count
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group">
            <button className="flex items-center gap-1 text-sm font-medium hover:text-blue-600">
              <span>Sort: {sortBy}</span>
              <ChevronDown className="h-4 w-4" />
            </button>

            <div className="absolute top-full right-0 mt-1 z-10">
              <div className="bg-white rounded-md shadow-lg border border-gray-200 p-2 w-48 hidden group-hover:block">
                <div className="space-y-1">
                  {["Date Created", "Due Date", "Title"].map((option) => (
                    <button
                      key={option}
                      onClick={() => setSortBy(option)}
                      className={`w-full text-left px-3 py-1.5 text-sm rounded-md ${
                        sortBy === option
                          ? "bg-blue-50 text-blue-700"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex border rounded-md overflow-hidden">
            <button
              className={`p-2 ${
                viewMode === "grid"
                  ? "bg-blue-50 text-blue-700"
                  : "hover:bg-gray-100"
              }`}
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
            >
              <div className="grid grid-cols-2 gap-0.5">
                <div className="w-1.5 h-1.5 bg-current"></div>
                <div className="w-1.5 h-1.5 bg-current"></div>
                <div className="w-1.5 h-1.5 bg-current"></div>
                <div className="w-1.5 h-1.5 bg-current"></div>
              </div>
            </button>
            <button
              className={`p-2 ${
                viewMode === "list"
                  ? "bg-blue-50 text-blue-700"
                  : "hover:bg-gray-100"
              }`}
              onClick={() => setViewMode("list")}
              aria-label="List view"
            >
              <div className="flex flex-col gap-0.5">
                <div className="w-4 h-1 bg-current"></div>
                <div className="w-4 h-1 bg-current"></div>
                <div className="w-4 h-1 bg-current"></div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Content Count and Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="text-sm font-bold flex items-center">
          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-md mr-2">
            {sortedExams.length}
          </span>
          exams found
        </div>
        <div className="relative w-full md:w-64">
          <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search exams..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-md border border-gray-300 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Empty state */}
      {sortedExams.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-bold mb-2">No exams found</h3>
          <p className="text-gray-600 mb-4">
            {searchQuery
              ? `No exams match your search "${searchQuery}"`
              : "There are no exams matching your current filters"}
          </p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Exams Grid/List */}
      {sortedExams.length > 0 && (
        <div
          className={`${
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "space-y-4"
          }`}
        >
          {sortedExams.map((exam) => (
            <Link
              key={exam.id}
              to={`take-exam/${exam.id}`}
              className="block transition-transform hover:-translate-y-1 hover:shadow-md"
            >
              {viewMode === "grid" ? (
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:border-blue-300 transition-colors h-full flex flex-col">
                  {/* Replace the image with a colored gradient background */}
                  <div
                    className={`h-40 overflow-hidden relative bg-gradient-to-r ${getLevelColor(
                      exam.level
                    )} flex items-center justify-center`}
                  >
                    <div className="text-center p-4">
                      <div className="absolute top-2 left-2">
                        {getStatusBadge(exam.submissionStatus, exam.completed)}
                      </div>
                      <div className="absolute top-2 right-2">
                        <span className="bg-white/80 backdrop-blur-sm text-gray-800 text-xs font-medium px-2 py-1 rounded-md">
                          {exam.level}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-white truncate max-w-[100%] mx-auto">
                        {exam.title}
                      </h3>
                    </div>
                  </div>

                  <div className="p-4 flex-grow flex flex-col">
                    {/* Rest of your card content remains the same */}
                    <div className="flex flex-wrap gap-y-2 text-sm text-gray-600 mb-3">
                      <div className="flex items-center w-1/2">
                        <BookOpen className="w-4 h-4 mr-1 text-blue-500" />
                        <span>{exam.questionCount} Questions</span>
                      </div>
                      <div className="flex items-center w-1/2">
                        <Clock className="w-4 h-4 mr-1 text-blue-500" />
                        <span>{exam.timeLimit} Minutes</span>
                      </div>
                      <div className="flex items-center w-full">
                        <Calendar className="w-4 h-4 mr-1 text-blue-500" />
                        <span>
                          Due: {new Date(exam.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">By {exam.teacher}</span>
                      <span className="text-blue-600 font-medium">
                        View Exam →
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <ExamListItem exam={exam} />
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function NavItem({
  label,
  active,
  onClick,
  count,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-3 font-semibold text-sm flex items-center ${
        active
          ? "text-blue-700 border-b-2 border-blue-600"
          : "text-gray-600 hover:text-gray-900 hover:border-b-2 hover:border-gray-300"
      }`}
    >
      {label}
      <span
        className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${
          active ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-700"
        }`}
      >
        {count}
      </span>
    </button>
  );
}
