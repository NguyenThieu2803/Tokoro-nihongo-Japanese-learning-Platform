/* eslint-disable @typescript-eslint/no-explicit-any */
import type React from "react";
import { useEffect, useState } from "react";
import {
  Search,
  Filter,
  CheckCircle,
  Clock,
  Calendar,
  FileText,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Input } from "../../../../components/ui/input";
import { Badge } from "../../../../components/ui/badge";
import { format } from "date-fns";
import { Link, useParams } from "react-router-dom";
import { ExamAvailable, getRoomExam } from "../../../../apis/LearnerExamAPI";

const LearnerExamTab: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string | null>("All Levels");
  const [searchQuery, setSearchQuery] = useState("");
  const { roomId } = useParams<{ roomId: string }>();
  const [exams, setExam] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Available"); // Added state for active tab

  useEffect(() => {
    const fetchExams = async () => {
      try {
        if (!roomId) {
          console.error("roomId is undefined, cannot fetch exams");
          setError("Room ID is missing. Please try again.");
          setLoading(false);
          return;
        }
        console.log("Fetching available exams for room:", roomId);
        const availableExams = await getRoomExam(roomId);
        console.log("API response course:", availableExams);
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
        console.error("Failed to get courses exams:", error);
        setError("Failed to load exams. Please try again later.");
        setLoading(false);
      }
    };
    fetchExams();
  }, [roomId]);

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
          <Link
            to="/learner/exams"
            className="mt-6 inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Return to Exam List
          </Link>
        </div>
      </div>
    );
  }

  const handleResetFilter = () => {
    setActiveFilter(null);
  };
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "M/d/yyyy");
  };

  const filteredExams = exams.filter((exam) => {
    // Apply tab filter
    if (activeTab === "Available" && exam.completed) {
      return false;
    }
    if (activeTab === "Completed" && !exam.completed) {
      return false;
    }

    // Apply level filter if active
    if (activeFilter && activeFilter !== "All Levels") {
      if (!exam.levelName.includes(activeFilter.replace("Level: ", ""))) {
        return false;
      }
    }

    // Apply search filter
    if (searchQuery) {
      return exam.title.toLowerCase().includes(searchQuery.toLowerCase());
    }

    return true;
  });

  return (
    <div className="p-4">
      {/* Tab navigation */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          className={`px-4 py-2 font-semibold text-sm ${
            activeTab === "Available"
              ? "text-blue-700 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-gray-900 hover:border-gray-300"
          }`}
          onClick={() => setActiveTab("Available")}
        >
          Available
        </button>
        <button
          className={`px-4 py-2 font-semibold text-sm ${
            activeTab === "Completed"
              ? "text-blue-700 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-gray-900 hover:border-gray-300"
          }`}
          onClick={() => setActiveTab("Completed")}
        >
          Completed
        </button>
      </div>

      {/* Filter and search section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {activeFilter && (
            <Badge
              variant="outline"
              className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-md font-medium"
            >
              Level:{" "}
              {activeFilter === "All Levels" ? "All Levels" : activeFilter}
              <button
                className="ml-2 text-blue-600"
                onClick={() => setActiveFilter(null)}
              >
                ×
              </button>
            </Badge>
          )}

          <Button
            variant="outline"
            size="sm"
            className="h-9"
            onClick={handleResetFilter}
          >
            Reset
          </Button>

          <Button variant="outline" size="sm" className="h-9 gap-2">
            <Filter className="h-4 w-4" />
            Add Filter
          </Button>

          <div className="flex items-center ml-auto md:ml-0">
            <span className="text-sm font-medium mr-2">Sort: Date Created</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ml-1"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search exams..."
              className="pl-10 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Exam count */}
      <div className="mb-4">
        <span className="inline-flex items-center justify-center bg-blue-100 text-blue-800 rounded-full w-8 h-8 font-semibold mr-2">
          {filteredExams.length}
        </span>
        <span className="font-semibold">exams found</span>
      </div>

      {/* Exams list */}
      <div className="space-y-4">
        {filteredExams.map((exam) => (
          <div
            key={exam.id}
            className="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="flex items-center text-green-600 font-medium">
                    <CheckCircle className="h-5 w-5 mr-1" />
                    {exam.submissionStatus}
                  </span>
                  <span className="text-gray-600">Level: {exam.level}</span>
                </div>
                <h3 className="text-xl font-bold mb-2">{exam.title}</h3>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-gray-600">
                  <div className="flex items-center">
                    <FileText className="h-4 w-4 mr-1" />
                    {exam.totalQuestions} Questions
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {exam.timeLimit} Minutes
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    Due: {formatDate(exam.endedAt)}
                  </div>
                </div>
              </div>
              <Link
                to={`/learner/exams/take-exam/${exam.id}`}
                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
              >
                View Exam
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LearnerExamTab;
