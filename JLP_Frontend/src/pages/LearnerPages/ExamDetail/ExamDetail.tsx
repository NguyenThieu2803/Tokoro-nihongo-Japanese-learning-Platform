import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Clock,
  BookOpen,
  User,
  Calendar,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Clock3,
  Award,
} from "lucide-react";
import { getExamDetails } from "../../../apis/LearnerExamAPI";

interface Answer {
  answerId: string;
  text: string;
  correct: boolean;
}

interface Question {
  questionId: string;
  content: string;
  audioUrl: string | null;
  imageUrl: string | null;
  answers: Answer[];
}

interface ExamDetail {
  examId: string;
  title: string;
  type: string;
  levelName: string;
  totalQuestions: number;
  timeLimit: number;
  createdAt: string;
  completed: boolean;
  submissionId: string | null;
  teacherName: string;
  questions?: Question[]; // Make questions optional
  examStatus: string;
  startedAt: string;
  endedAt: string;
  learnerExamId: string | null;
  submissionStatus?: string; // Add submissionStatus field
}

export default function ExamDetail() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState<ExamDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExam = async () => {
      setLoading(true);
      try {
        if (!examId) {
          throw new Error("Exam ID is undefined");
        }
        const response = await getExamDetails(examId);

        // Check if the exam is within its time window
        const now = new Date();
        const startDate = new Date(response.startedAt);
        const endDate = new Date(response.endedAt);

        console.log("Current time:", now.toISOString());
        console.log("Exam start time:", startDate.toISOString());
        console.log("Exam end time:", endDate.toISOString());

        // Always force mark as AVAILABLE if within time window
        if (now >= startDate && now <= endDate) {
          console.log(
            "Exam is within time window. Setting status to AVAILABLE"
          );
          response.examStatus = "AVAILABLE";
        } else {
          console.log(
            `Exam is outside time window. Current status: ${response.examStatus}`
          );
        }

        // Convert the response to match ExamDetail interface
        const examDetail: ExamDetail = {
          ...response,
          questions: Array.isArray(response.questions) ? response.questions : undefined
        };

        setExam(examDetail);
      } catch (error) {
        console.error("Error fetching exam:", error);
        setError("Failed to load exam details. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchExam();
  }, [examId]);

  const handleStartExam = () => {
    navigate(`/learner/exams/take-exam/${examId}/start`);
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toUpperCase()) {
      case "AVAILABLE":
      case "ONGOING":
        return (
          <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-4 h-4 mr-1" />
            Available
          </div>
        );
      case "COMPLETED":
        return (
          <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            <Award className="w-4 h-4 mr-1" />
            Completed
          </div>
        );
      case "UPCOMING":
        return (
          <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800">
            <Clock3 className="w-4 h-4 mr-1" />
            Upcoming
          </div>
        );
      case "EXPIRED":
        return (
          <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            <AlertCircle className="w-4 h-4 mr-1" />
            Expired
          </div>
        );
      default:
        return (
          <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            <AlertCircle className="w-4 h-4 mr-1" />
            {status || "Unknown"}
          </div>
        );
    }
  };

  // Function to generate a background color based on exam level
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

  if (!exam) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12 bg-red-50 rounded-lg border border-red-100">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-600">Exam Not Found</h2>
          <p className="mt-2 text-gray-600">
            The exam you're looking for doesn't exist or has been removed.
          </p>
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

  const formattedStartDate = new Date(exam?.startedAt || "").toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC", // Ensure times are interpreted as UTC
      hour12: true,
    }
  );

  const formattedEndDate = new Date(exam?.endedAt || "").toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC", // Ensure times are interpreted as UTC
      hour12: true,
    }
  );

  // Calculate time remaining
  const now = new Date();
  const dueDate = new Date(exam?.endedAt || "");
  // Adjust for timezone if necessary (if server provides UTC dates)
  const timeRemaining = dueDate.getTime() - now.getTime();
  const daysRemaining = Math.max(
    0,
    Math.floor(timeRemaining / (1000 * 60 * 60 * 24))
  );
  const hoursRemaining = Math.max(
    0,
    Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  );

  return (
    <main className="container mx-auto py-8 px-4 bg-gray-50 min-h-screen">
      <div className="mb-6">
      <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back
        </button>
      </div>

      <div className="max-w-4xl mx-auto bg-white rounded-xl border shadow-md overflow-hidden">
        {/* Hero Section with colored label instead of image */}
        <div
          className={`relative h-48 bg-gradient-to-r ${getLevelColor(
            exam?.levelName || ""
          )}`}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center p-6 bg-white/10 backdrop-blur-sm rounded-lg shadow-inner w-5/6">
              <div className="mb-2">
                {getStatusBadge(exam?.examStatus || "")} 
              </div>
              <h1 className="text-3xl font-bold mb-1 text-white">
                {exam?.title}
              </h1>
              <div className="flex items-center justify-center">
                <span className="bg-white/20 px-3 py-1 rounded-full text-sm backdrop-blur-sm text-white">
                  {exam?.type} • Level {exam?.levelName}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-6 space-y-6">
          <div className="prose max-w-none">
            <p className="text-gray-700 leading-relaxed">
              This is a {exam?.type} for JLPT level {exam?.levelName}. The exam
              contains {exam?.totalQuestions} questions that need to be
              completed within {exam?.timeLimit} minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 rounded-lg p-5 border border-blue-100">
              <h3 className="font-semibold text-blue-800 mb-4">Exam Details</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Clock className="mr-3 h-5 w-5 text-blue-500" />
                  <span className="text-gray-700">
                    {exam?.timeLimit} minutes
                  </span>
                </div>
                <div className="flex items-center">
                  <BookOpen className="mr-3 h-5 w-5 text-blue-500" />
                  <span className="text-gray-700">
                    {exam?.totalQuestions} questions
                  </span>
                </div>
                <div className="flex items-center">
                  <User className="mr-3 h-5 w-5 text-blue-500" />
                  <span className="text-gray-700">{exam?.teacherName}</span>
                </div>
              </div>
            </div>

            <div className="bg-indigo-50 rounded-lg p-5 border border-indigo-100">
              <h3 className="font-semibold text-indigo-800 mb-4">
                Exam Schedule
              </h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Calendar className="mr-3 h-5 w-5 text-indigo-500" />
                  <div>
                    <div className="text-gray-700">
                      Starts: {formattedStartDate}
                    </div>
                    <div className="text-gray-700">
                      Ends: {formattedEndDate}
                    </div>
                  </div>
                </div>
                {exam?.examStatus?.toUpperCase() !== "EXPIRED" && (
                  <div className="mt-3">
                    <div className="text-sm text-indigo-700 mb-1">
                      Time Remaining:
                    </div>
                    <div className="flex space-x-2">
                      <div className="bg-white px-3 py-2 rounded border border-indigo-200 text-center min-w-[80px]">
                        <div className="text-xl font-bold text-indigo-800">
                          {daysRemaining}
                        </div>
                        <div className="text-xs text-gray-500">days</div>
                      </div>
                      <div className="bg-white px-3 py-2 rounded border border-indigo-200 text-center min-w-[80px]">
                        <div className="text-xl font-bold text-indigo-800">
                          {hoursRemaining}
                        </div>
                        <div className="text-xs text-gray-500">hours</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {exam?.examStatus?.toUpperCase() == "COMPLETED" && (
            <div className="bg-green-50 p-5 rounded-lg border border-green-100">
              <h3 className="font-semibold text-green-800 mb-2 flex items-center">
                <Award className="mr-2 h-5 w-5" />
                Your Result
              </h3>
              <p className="text-gray-700">
                You have completed this exam. Click below to view your results.
              </p>
            </div>
          )}
        </div>

        {/* Card Footer */}
        <div className="p-6 border-t bg-gray-50">
          {exam?.examStatus?.toUpperCase() === "AVAILABLE" || exam?.examStatus?.toUpperCase() === "IN_PROGRESS" ? (
            exam?.submissionStatus === "DRAFT" ? (
              // Green button for "Continue Exam"
              <button
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 px-6 rounded-lg font-medium shadow-md transition-all hover:shadow-lg flex items-center justify-center"
                onClick={handleStartExam}
              >
                <Clock className="mr-2 h-5 w-5" />
                Continue Exam
              </button>
            ) : (
              // Blue button for "Start Exam Now"
              <button
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 px-6 rounded-lg font-medium shadow-md transition-all hover:shadow-lg flex items-center justify-center"
                onClick={handleStartExam}
              >
                <Clock className="mr-2 h-5 w-5" />
                Start Exam Now
              </button>
            )
          ) : exam?.examStatus?.toUpperCase() == "COMPLETED" ? (
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-medium shadow-md transition-all hover:shadow-lg flex items-center justify-center"
                onClick={() =>
                  navigate(`/learner/exams/take-exam/${exam.examId}/results`)
                }
              >
                <Award className="mr-2 h-5 w-5" />
                View Detailed Results
              </button>
              
            </div>
          ) : exam?.examStatus?.toUpperCase() === "UPCOMING" ? (
            <button
              disabled
              className="w-full bg-gray-200 text-gray-500 py-3 px-6 rounded-lg font-medium cursor-not-allowed flex items-center justify-center"
            >
              <Clock3 className="mr-2 h-5 w-5" />
              Not Available Yet
            </button>
          ) : (
            <button
              disabled
              className="w-full bg-gray-200 text-gray-500 py-3 px-6 rounded-lg font-medium cursor-not-allowed flex items-center justify-center"
            >
              <AlertCircle className="mr-2 h-5 w-5" />
              Exam Expired
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
