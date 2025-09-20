import React from "react";
import {
  Clock,
  HelpCircle,
  Calendar,
  User,
  CheckCircle,
  AlertCircle,
  Clock3,
} from "lucide-react";

interface ExamProps {
  examId: string;
  title: string;
  type: string;
  levelName: string;
  totalQuestions: number;
  timeLimit: number;
  teacherName: string;
  createdAt: string;
  completed: boolean;
  submissionId: string | null;
  examStatus: string;
  startedAt: string;
  endedAt: string;
  learnerExamId: string | null;
}

interface ExamCardProps {
  exam: ExamProps;
}

const ExamCard: React.FC<ExamCardProps> = ({ exam }) => {
  // Function to get the appropriate level badge color
  const getLevelColor = (level: string) => {
    switch (level?.toUpperCase()) {
      case "N1":
        return "from-red-500 to-pink-600";
      case "N2":
        return "from-orange-500 to-amber-600";
      case "N3":
        return "from-purple-500 to-pink-600";
      case "N4":
        return "from-green-500 to-teal-600";
      case "N5":
        return "from-blue-500 to-indigo-600";
      default:
        return "from-gray-600 to-gray-800";
    }
  };

  // Function to get level badge text color
  const getLevelTextColor = (level: string) => {
    switch (level?.toUpperCase()) {
      case "N1":
        return "bg-red-100 text-red-700";
      case "N2":
        return "bg-orange-100 text-orange-700";
      case "N3":
        return "bg-purple-100 text-purple-700";
      case "N4":
        return "bg-green-100 text-green-700";
      case "N5":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusBadge = (status: string, completed?: boolean) => {
    if (completed) {
      return (
        <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          <CheckCircle className="w-3 h-3 mr-1" />
          Completed
        </div>
      );
    }

    // Status based on API values
    switch (status?.toUpperCase()) {
      case "AVAILABLE":
      case "ONGOING":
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

  // Format dates properly
  const formatDate = (dateString: string) => {
    if (!dateString) return "Not set";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Invalid date";
    }
  };

  const teacherDisplayName =
    exam.teacherName && exam.teacherName !== "null null"
      ? exam.teacherName
      : "Not Assigned";

  return (
    <div className="border rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow learner-exams-container">
      <div className="relative">
        <div
          className={`w-full h-32 bg-gradient-to-r ${getLevelColor(
            exam.levelName
          )} flex items-center justify-center p-4`}
        >
          <h3 className="font-bold text-white text-xl px-4 text-center">
            {exam.title}
          </h3>
        </div>
        <div className="absolute top-2 left-2">
          {getStatusBadge(exam.examStatus, exam.completed)}
        </div>
      </div>
      <div className="p-4">
        <div className="space-y-2">
          {/* Quiz type and level */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 text-gray-600 font-medium">
              <span className="px-2 py-0.5 bg-gray-100 rounded-full">
                {exam.type}
              </span>
            </div>
            <div
              className={`px-2 py-0.5 rounded-full ${getLevelTextColor(
                exam.levelName
              )} font-bold`}
            >
              {exam.levelName}
            </div>
          </div>

          {/* Question count and time limit */}
          <div className="flex items-center justify-between text-xs mt-2">
            <div className="flex items-center gap-1 text-gray-600 font-medium">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{exam.totalQuestions} Questions</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600 font-medium">
              <Clock className="h-3.5 w-3.5" />
              <span>{exam.timeLimit} minutes</span>
            </div>
          </div>

          {/* Teacher name */}
          <div className="flex items-center gap-1 text-gray-600 font-medium text-xs mt-2">
            <User className="h-3.5 w-3.5" />
            <span>Teacher: {teacherDisplayName}</span>
          </div>
        </div>

        {/* Date information */}
        <div className="flex items-center justify-between mt-4 text-xs text-gray-500 border-t pt-3">
          <div className="flex items-center gap-1 font-medium">
            <Calendar className="h-3.5 w-3.5" />
            <span>Created: {formatDate(exam.createdAt)}</span>
          </div>

          <div className="flex items-center gap-1 font-medium">
            <Calendar className="h-3.5 w-3.5" />
            <span>Due: {formatDate(exam.endedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamCard;
