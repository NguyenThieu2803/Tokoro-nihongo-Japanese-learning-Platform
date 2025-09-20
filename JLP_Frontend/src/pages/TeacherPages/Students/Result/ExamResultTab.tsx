import React, { useState, useEffect } from "react";
import { FiBarChart2 } from "react-icons/fi";
import { Link, useParams } from "react-router-dom";
import {
  getKeyMetrics,
  getOverall,
  getResults,
  getStrengthAndWeakmess,
} from "../../../../apis/teacherPortalApis";

interface Result {
  submissionId: number;
  examTitle: string;
  submittedAt: string;
  score: number;
  maxScore: number;
  status: string;
  timeSpent: string;
}

interface Stats {
  averageScore: number;
  examsTaken: number;
  examsPassed: number;
  strongestArea: string;
  weakestArea: string;
  mostRecentExam: string;
  improvementTrend: string;
}

interface PerformanceSummaryProps {
  stats: Stats | null;
}

const dateFormatter = (dateString: string) => {
  return new Date(dateString).toLocaleString("en-US", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ResultTab: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const [results, setResults] = useState<Result[]>([]);
  const [statsData, setStatsData] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const MAX_SCORE = 100; // Assuming max score is 100 for all exams
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        if (!roomId) {
          throw new Error("Room ID is required");
        }

        // Fetch all data concurrently
        const [overallData, keyMetricsData, strengthData, resultsData] =
          await Promise.all([
            getOverall(roomId),
            getKeyMetrics(roomId),
            getStrengthAndWeakmess(roomId),
            getResults(roomId),
          ]);

        // Combine stats data
        const stats: Stats = {
          averageScore: overallData.result.averageScore,
          examsTaken: keyMetricsData.result.examsTaken,
          examsPassed: Math.round(
            (keyMetricsData.result.passRate *
              keyMetricsData.result.examsTaken) /
            100
          ),
          strongestArea: strengthData.result.strongestArea,
          weakestArea: strengthData.result.needsImprovement,
          mostRecentExam: keyMetricsData.result.lastExam,
          improvementTrend: `${keyMetricsData.result.improvement >= 0 ? "+" : ""
            }${keyMetricsData.result.improvement}%`,
        };

        setStatsData(stats);
        setResults(resultsData.result);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        // Create default stats with safe values to prevent errors
        setStatsData({
          averageScore: 0,
          examsTaken: 0,
          examsPassed: 0,
          strongestArea: "N/A",
          weakestArea: "N/A",
          mostRecentExam: "N/A",
          improvementTrend: "0%",
        });
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [roomId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Performance Results
        </h2>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <PerformanceSummary stats={statsData} />

      <div className="bg-white rounded-lg shadow overflow-hidden mt-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Exam Results</h3>
        </div>
        {results.length > 0 ? (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Exam Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time Spent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {results.map((result) => (
                <tr key={result.submissionId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">
                      {result.examTitle}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {dateFormatter(result.submittedAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900 mr-2">
                        {result.score}/{MAX_SCORE || 0}
                      </span>
                      <span className="text-sm text-gray-500">
                        ({Math.round((result.score / MAX_SCORE) * 100)}%)
                      </span>
                    </div>
                    <div className="w-24 h-2 bg-gray-200 rounded-full mt-1">
                      <div
                        className={`h-2 ${result.score / MAX_SCORE >= 0.6
                          ? "bg-green-500"
                          : "bg-red-500"
                          } rounded-full`}
                        style={{
                          width: `${(result.score / MAX_SCORE) * 100}%`,
                        }}
                      ></div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${result.status === "passed"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                        } capitalize`}
                    >
                      {result.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {result.timeSpent}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <Link
                      to={`/teacher/students/results/${result.submissionId}`}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">No exam results available yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

const PerformanceSummary: React.FC<PerformanceSummaryProps> = ({ stats }) => {
  if (!stats || Object.keys(stats).length === 0) return null;

  // Calculate pass rate safely
  const passRate = stats.examsTaken > 0
    ? ((stats.examsPassed / stats.examsTaken) * 100).toFixed(0)
    : "0";

  // Safe rendering of average score with fallback
  const averageScore = stats.averageScore ?? 0;

  // Safe access to other properties with fallbacks
  const strongestArea = stats.strongestArea || "N/A";
  const weakestArea = stats.weakestArea || "N/A";
  const mostRecentExam = stats.mostRecentExam || "N/A";
  const improvementTrend = stats.improvementTrend || "0%";

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            Overall Performance
          </h3>
          <FiBarChart2 className="text-blue-500 text-xl" />
        </div>
        <div className="flex items-center justify-center py-4">
          <div className="relative w-32 h-32">
            <svg className="w-full h-full" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="10"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#3b82f6"
                strokeWidth="10"
                strokeDasharray="283"
                strokeDashoffset={283 - (283 * averageScore) / 100}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-bold text-gray-900">
                {averageScore}%
              </span>
            </div>
          </div>
        </div>
        <div className="text-center mt-4">
          <p className="text-sm text-gray-500">
            Average score across all assessments
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Key Metrics</h3>
        <ul className="space-y-3">
          <li className="flex justify-between">
            <span className="text-sm text-gray-500">Exams Taken:</span>
            <span className="text-sm font-medium text-gray-900">
              {stats.examsTaken || 0}
            </span>
          </li>
          <li className="flex justify-between">
            <span className="text-sm text-gray-500">Pass Rate:</span>
            <span className="text-sm font-medium text-gray-900">
              {passRate}%
            </span>
          </li>
          <li className="flex justify-between">
            <span className="text-sm text-gray-500">Last Exam:</span>
            <span className="text-sm font-medium text-gray-900">
              {mostRecentExam}
            </span>
          </li>
          <li className="flex justify-between">
            <span className="text-sm text-gray-500">Improvement:</span>
            <span
              className={`text-sm font-medium ${improvementTrend.startsWith("+")
                ? "text-green-600"
                : "text-red-600"
                }`}
            >
              {improvementTrend}
            </span>
          </li>
        </ul>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Strengths & Weaknesses
        </h3>
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-2">
              Strongest Area
            </h4>
            <div className="bg-green-100 text-green-800 px-3 py-2 rounded text-sm">
              {strongestArea}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-2">
              Needs Improvement
            </h4>
            <div className="bg-yellow-100 text-yellow-800 px-3 py-2 rounded text-sm">
              {weakestArea}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultTab;
