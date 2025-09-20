import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getExamSubmission } from "../../../../apis/LearnerExamAPI";
import { showErrorToast } from "../../../../utils/toast";

export default function LearnerExamDetailResult() {
  // Change this from submissionId to match the route parameter name
  const { submissionId } = useParams<{ submissionId: string }>();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);
  console.log(
    "DetailExamResult component mounted with submissionId:",
    submissionId
  );
  useEffect(() => {
    const fetchExamResult = async () => {
      if (!submissionId) {
        setError("No submissionId provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getExamSubmission(submissionId);

        // Check if the API returns success: false with access denied message
        if (!data.success) {
          setAccessDenied(true);
          setError(
            data.message ||
              "You do not have permission to view the results of this exam."
          );
          return;
        }

        setResult(data.result);
      } catch (error: any) {
        console.error("Failed to fetch exam result:", error);

        // Check for specific access denied error message
        if (
          error?.message?.includes(
            "You do not have access to view the result of this exam"
          ) ||
          error?.response?.data?.message?.includes(
            "You do not have access to view the result of this exam"
          ) ||
          error?.response?.data?.message?.includes(
            "Viewing detailed results for this exam is not allowed"
          )
        ) {
          setAccessDenied(true);
          setError(
            "You do not have permission to view the results of this exam."
          );
        } else {
          setError("Failed to load exam results. Please try again later.");
          showErrorToast("Failed to load exam results");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchExamResult();
  }, [submissionId]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 min-h-[400px] flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-t-blue-600 border-b-blue-600 border-l-transparent border-r-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-lg font-medium text-gray-700">
            Loading results...
          </p>
        </div>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12 bg-amber-50 rounded-lg border border-amber-200">
          <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-amber-700">Access Denied</h2>
          <p className="mt-2 text-gray-700 max-w-md mx-auto">
            You do not have permission to view the results of this exam yet.
            Your instructor may release results at a later time.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link
              to="/learner/class-rooms"
              className="inline-flex items-center px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Exam List
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12 bg-red-50 rounded-lg border border-red-100">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-600">
            Error Loading Results
          </h2>
          <p className="mt-2 text-gray-600">{error}</p>
          <Link
            to="/learner/class-rooms"
            className="mt-6 inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Return to Exam List
          </Link>
        </div>
      </div>
    );
  }

  // Calculate percentage for the circular progress indicator
  const scorePercentage = (result.score / 100) * 332; // 332 is approx. circumference of a circle with radius 53

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <ToastContainer />

      {/* Back button */}
      <div className="mb-6">
        <Link
          to="/learner/class-rooms"
          className="inline-flex items-center text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Link>
      </div>

      {/* Results Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold mb-2">
            {result.examTitle} - Results
          </h1>
          <p className="text-gray-600">
            Completed on {new Date(result.submittedAt).toLocaleString()}
          </p>
        </div>

        <div className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Score Visualization */}
            <div className="w-full md:w-1/3 flex flex-col items-center">
              <div className="relative">
                <svg width="120" height="120" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="53"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="53"
                    fill="none"
                    stroke={
                      result.score >= 70
                        ? "#10b981"
                        : result.score >= 40
                        ? "#f59e0b"
                        : "#ef4444"
                    }
                    strokeWidth="10"
                    strokeDasharray="332"
                    strokeDashoffset={332 - scorePercentage}
                    transform="rotate(-90 60 60)"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-3xl font-bold">{result.score}%</div>
                    <div className="text-xs text-gray-500">Score</div>
                  </div>
                </div>
              </div>
              <div className="mt-4 text-center">
                <div
                  className={`text-lg font-semibold ${
                    result.score >= 70
                      ? "text-green-600"
                      : result.score >= 40
                      ? "text-amber-600"
                      : "text-red-600"
                  }`}
                >
                  {result.passed ? "Passed!" : "Not Passed"}
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="w-full md:w-2/3">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                  <div className="text-blue-700 text-xs font-semibold mb-1">
                    CORRECT ANSWERS
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-blue-600 mr-2" />
                    <div className="text-lg font-bold">
                      {result.totalCorrectAnswers} / {result.totalQuestions}
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                  <div className="text-green-700 text-xs font-semibold mb-1">
                    SPEND TIME
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-green-600 mr-2" />
                    <div className="text-sm font-bold truncate">
                      {result.spentTime / 60} minutes
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                  <div className="text-purple-700 text-xs font-semibold mb-1">
                    QUESTIONS
                  </div>
                  <div className="flex items-center">
                    <Award className="h-5 w-5 text-purple-600 mr-2" />
                    <div className="text-lg font-bold">
                      {result.totalQuestions}
                    </div>
                  </div>
                </div>

                <div className="col-span-full">
                  <div className="mt-4">
                    <div className="flex justify-between mb-1 text-sm">
                      <span className="font-medium">Performance</span>
                      <span>{result.score}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          result.score >= 70
                            ? "bg-green-500"
                            : result.score >= 40
                            ? "bg-amber-500"
                            : "bg-red-500"
                        }`}
                        style={{ width: `${result.score}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Questions and Answers */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold">Questions and Answers</h2>
          <p className="text-gray-600">
            Review your responses and see the correct answers.
          </p>
        </div>

        <div className="divide-y divide-gray-200">
          {result.questionResults.map((question: any, index: any) => {
            // Find if the user's answer was correct
            const userAnswer = question.answers[0]; // API returns only the selected answer
            const isCorrect = userAnswer?.correct || false;

            return (
              <div key={question.questionId} className="p-6">
                <div className="flex items-start mb-4">
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                      isCorrect
                        ? "bg-green-100 text-green-600"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <XCircle className="h-5 w-5" />
                    )}
                  </div>
                  <div className="w-full">
                    <h3 className="font-medium text-lg mb-2">
                      Question {index + 1}: {question.content}
                    </h3>

                    {/* Display question image if available */}
                    {question.imageUrl && (
                      <div className="mb-3">
                        <img
                          src={question.imageUrl}
                          alt="Question illustration"
                          className="max-w-full rounded-md border border-gray-200 mb-2"
                        />
                      </div>
                    )}

                    {/* Display audio player if available */}
                    {question.audioUrl && (
                      <div className="mb-3">
                        <audio controls className="w-full">
                          <source src={question.audioUrl} type="audio/mpeg" />
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    )}

                    <div className="mb-2">
                      <div className="text-sm text-gray-500 mb-1">
                        Your answer:
                      </div>
                      <div
                        className={`p-3 rounded-md ${
                          isCorrect
                            ? "bg-green-50 border border-green-200"
                            : "bg-red-50 border border-red-200"
                        }`}
                      >
                        {userAnswer.text}
                      </div>
                    </div>

                    {!isCorrect && (
                      <div className="mb-2">
                        <div className="text-sm text-gray-500 mb-1">
                          Correct answer was:
                        </div>
                        <div className="p-3 rounded-md bg-green-50 border border-green-200">
                          {/* Find and display the correct answer */}
                          {question.answers.find(
                            (answer: { correct: any }) => answer.correct
                          )?.text || (
                            <p className="italic text-gray-500">
                              The correct answer was not provided in the data.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-6 flex justify-end gap-4">
        <Link
          to="/learner/class-rooms"
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
        >
          Back to Exams
        </Link>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Print Results
        </button>
      </div>
    </div>
  );
}
